// Shell: ejecuta líneas como lo haría bash (tuberías, redirecciones, comodines) y guarda su estado.

import { COMANDOS_MOTOR, INTERNAS } from './comandos';
import { type Ctx, MENSAJE, mirar } from './comandos/comun';
import { ayudaDe } from './comandos/sistema';
import { FUERA, FUTURAS, mensajeNoEncontrada } from './conocidas';
import type { CodigoError } from './errores';
import { type Entorno, expandir } from './expansion';
import { Historial } from './historial';
import type { Editor, Entrada, Interrupcion, Salida } from './io';
import { type Simple, analizar } from './parser';
import { POLITICA_LIBRE, type Politica } from './politica';
import { type RutaAbs, formatearRuta, resolverRuta, rutaAbsoluta } from './rutas';
import { CASA, EQUIPO, USUARIO, puede } from './usuarios';
import type { Reloj, Vfs } from './vfs';

/** Algo que pasó durante una línea y que interesa al juego (logros). */
export type HechoLinea = { t: 'script'; ruta: string } | { t: 'interrupcion' };

export interface OpcionesShell {
  vfs: Vfs;
  /** Carpeta inicial. Debe existir. */
  cwdInicial: string;
  /** Carpeta anterior, para `cd -`. */
  cwdAnterior?: string;
  politica?: Politica;
  /** Espera simulada. Las pruebas pasan una que no espera. */
  esperar?: (ms: number) => Promise<void>;
  /** Máximo de líneas que ejecuta un script antes de pararlo (bucles infinitos). */
  maxPasosScript?: number;
}

export interface ResultadoLinea {
  /** Errores de la línea, para el tutor y para contar fallos. Vacío si fue bien. */
  codigos: CodigoError[];
  /** La línea pidió cerrar el terminal. */
  salir: boolean;
  hechos: HechoLinea[];
}

export interface OpcionesEjecucion {
  salida: Salida;
  teclado?: Entrada;
  interrupcion?: Interrupcion;
  editor?: Editor;
  /** Filas y columnas visibles del terminal. */
  altoTerminal?: number;
  anchoTerminal?: number;
  /** Por defecto, sí. */
  guardarEnHistorial?: boolean;
}

/** Lo que recuerda una línea mientras se ejecuta. */
interface EnCurso {
  o: OpcionesEjecucion;
  r: ResultadoLinea;
}

const interrumpida = (e: EnCurso) => e.o.interrupcion?.pendiente === true;

export class Shell {
  readonly vfs: Vfs;
  readonly reloj: Reloj;
  readonly historial = new Historial();
  readonly politica: Politica;
  private cwd: RutaAbs;
  private anterior: RutaAbs | null;
  /** Código de salida de la última orden (`$?`). */
  private codigo = 0;

  constructor(opciones: OpcionesShell) {
    this.vfs = opciones.vfs;
    this.reloj = opciones.vfs.reloj;
    this.politica = opciones.politica ?? POLITICA_LIBRE;
    this.cwd = rutaAbsoluta(opciones.cwdInicial);
    this.anterior = opciones.cwdAnterior ? rutaAbsoluta(opciones.cwdAnterior) : null;
    if (!this.vfs.esCarpeta(this.cwd)) throw new Error(`La carpeta inicial no existe: ${opciones.cwdInicial}`);
  }

  rutaActual(): RutaAbs {
    return this.cwd;
  }

  rutaAnterior(): RutaAbs | null {
    return this.anterior;
  }

  resolver(texto: string): RutaAbs {
    return resolverRuta(texto, this.cwd);
  }

  textoPrompt(): string {
    const ruta = formatearRuta(this.cwd);
    const corta = ruta === CASA || ruta.startsWith(`${CASA}/`) ? `~${ruta.slice(CASA.length)}` : ruta;
    return `${USUARIO}@${EQUIPO}:${corta}$ `;
  }

  async ejecutar(linea: string, opciones: OpcionesEjecucion): Promise<ResultadoLinea> {
    const r: ResultadoLinea = { codigos: [], salir: false, hechos: [] };
    if (linea.trim() === '') return r;
    const e: EnCurso = { o: opciones, r };
    let texto = linea;
    let a = analizar(texto);
    while (a.t === 'incompleta') {
      opciones.salida.escribir('> ', 'stdout');
      const mas = (await opciones.teclado?.leerLinea()) ?? null;
      if (mas === null) {
        opciones.salida.escribir(interrumpida(e) ? '^C\n' : '\n', 'stdout');
        if (!interrumpida(e)) this.fallo(e, 'SINTAXIS', 'bash: error de sintaxis: no se esperaba el final del fichero');
        this.codigo = interrumpida(e) ? 130 : 2;
        this.recordar(texto, opciones);
        return r;
      }
      texto = a.union === '' ? texto.slice(0, -1) + mas : texto + a.union + mas;
      a = analizar(texto);
    }
    this.recordar(texto, opciones);
    if (a.t === 'sintaxis') {
      this.fallo(e, 'SINTAXIS', `bash: error de sintaxis cerca del elemento inesperado \`${a.cerca}'`);
      this.codigo = 2;
      return r;
    }
    if (a.t === 'futuro') {
      this.aviso(e, 'NO_APRENDIDO', `«${a.que}» existe en bash, pero este simulador todavía no lo entiende.`);
      return r;
    }
    for (const t of a.tuberias) {
      if ((t.antes === '&&' && this.codigo !== 0) || (t.antes === '||' && this.codigo === 0)) continue;
      this.codigo = await this.tuberia(t.ordenes, e);
      if (interrumpida(e)) {
        opciones.salida.escribir('^C\n', 'stdout');
        this.codigo = 130;
        break;
      }
      if (r.salir) break;
    }
    return r;
  }

  private recordar(texto: string, o: OpcionesEjecucion): void {
    if (o.guardarEnHistorial !== false) this.historial.agregar(texto.replace(/\n/g, ' '));
  }

  private fallo(e: EnCurso, codigo: CodigoError, texto: string): void {
    e.r.codigos.push(codigo);
    if (texto) e.o.salida.escribir(`${texto}\n`, 'stderr');
  }

  private aviso(e: EnCurso, codigo: CodigoError, texto: string): void {
    e.r.codigos.push(codigo);
    e.o.salida.escribir(`[Aula] ${texto}\n`, 'aula');
  }

  private entorno(): Entorno {
    const valores: Record<string, string> = {
      HOME: CASA,
      USER: USUARIO,
      LOGNAME: USUARIO,
      HOSTNAME: EQUIPO,
      SHELL: '/bin/bash',
      PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/games:/usr/local/games:/snap/bin',
      LANG: 'es_ES.UTF-8',
      PWD: formatearRuta(this.cwd),
      OLDPWD: this.anterior ? formatearRuta(this.anterior) : '',
      '?': String(this.codigo),
      '0': 'bash',
      '#': '0',
    };
    return { vfs: this.vfs, cwd: this.cwd, valor: (v) => (Object.hasOwn(valores, v) ? valores[v] : '') };
  }

  /** Ejecuta órdenes unidas por `|`: lo que saca una es la entrada de la siguiente. */
  private async tuberia(ordenes: Simple[], e: EnCurso): Promise<number> {
    let entrada: string | null = null;
    let codigo = 0;
    for (const [i, orden] of ordenes.entries()) {
      const sale: string[] | null = i < ordenes.length - 1 ? [] : null;
      const antes = this.cwd;
      const anterior = this.anterior;
      codigo = await this.simple(orden, entrada, sale, e);
      if (ordenes.length > 1) {
        // Dentro de una tubería, `cd` cambia la carpeta de otro bash, no la de este.
        this.cwd = antes;
        this.anterior = anterior;
        e.r.salir = false;
      }
      if (interrumpida(e)) return 130;
      entrada = sale ? sale.join('') : null;
    }
    return codigo;
  }

  private async simple(orden: Simple, entrada: string | null, sale: string[] | null, e: EnCurso): Promise<number> {
    const env = this.entorno();
    const raro = orden.palabras.find((p) => p.some((x) => 'texto' in x && !x.citado && /\{[^{}\s]*(,|\.\.)[^{}\s]*\}/.test(x.texto)));
    if (raro) {
      this.aviso(e, 'FUERA_DE_AULA', 'Las llaves `{a,b}` existen en bash, pero no están en este simulador.');
      return 1;
    }
    const primera = orden.palabras[0]?.[0];
    if (primera && 'texto' in primera && !primera.citado && /^[A-Za-z_]\w*=/.test(primera.texto)) {
      this.aviso(e, 'NO_APRENDIDO', 'Las variables se aprenden más adelante.');
      return 1;
    }

    // Redirecciones: se preparan antes de ejecutar, como en bash (`>` vacía el fichero aunque la orden falle).
    let texto = entrada;
    let destino: RutaAbs | null = null;
    let errores: RutaAbs | null = null;
    for (const x of orden.redirecciones) {
      const nombres = expandir(x.destino, env);
      const nombre = nombres[0] ?? '';
      const mal = (codigo: CodigoError, m: string) => {
        this.fallo(e, codigo, `bash: ${nombre}: ${m}`);
        return 1;
      };
      if (nombres.length !== 1) return mal('SINTAXIS', 'redireccionamiento ambiguo');
      const ruta = this.resolver(nombre);
      const nulo = formatearRuta(ruta) === '/dev/null';
      if (x.modo === 'leer') {
        const n = mirar(this, nombre);
        if (nulo) texto = '';
        else if (!n.ok) return mal(n.error, MENSAJE[n.error]);
        else if (n.valor.tipo === 'carpeta') {
          this.fallo(e, 'ES_CARPETA', `${orden.palabras.length ? expandir(orden.palabras[0], env)[0] : 'bash'}: -: ${MENSAJE.ES_CARPETA}`);
          return 1;
        } else {
          const t = this.vfs.leer(n.valor);
          if (!t.ok) return mal(t.error, MENSAJE[t.error]);
          texto = t.valor;
        }
        continue;
      }
      if (!nulo) {
        const w = nombre === '' ? ({ ok: false, error: 'NO_EXISTE' } as const) : nombre.endsWith('/') ? ({ ok: false, error: 'ES_CARPETA' } as const) : this.vfs.escribir(ruta, '', x.modo === 'anadir');
        if (!w.ok) return mal(w.error, MENSAJE[w.error]);
      }
      if (x.fd === 2) errores = ruta;
      else destino = ruta;
    }

    const palabras = orden.palabras.flatMap((p) => expandir(p, env));
    if (!palabras.length) return 0;
    const [nombre, ...args] = palabras;
    const { salida, teclado, interrupcion, altoTerminal = 24, anchoTerminal = 80 } = e.o;
    const guardar = (r: RutaAbs, t: string) => {
      if (formatearRuta(r) !== '/dev/null') this.vfs.escribir(r, t, true);
    };
    const c: Ctx = {
      nombre,
      args,
      vfs: this.vfs,
      entrada: texto,
      aPantalla: !destino && !sale,
      alto: altoTerminal,
      ancho: anchoTerminal,
      teclado,
      interrupcion,
      resolver: (t) => this.resolver(t),
      escribir: (t, pintado) => {
        if (destino) guardar(destino, t);
        else if (sale) sale.push(t);
        else salida.escribir(t, 'stdout', pintado);
      },
      error: (codigo, t) => {
        e.r.codigos.push(codigo);
        if (t && errores) guardar(errores, `${t}\n`);
        else if (t) salida.escribir(`${t}\n`, 'stderr');
      },
      aula: (codigo, t) => this.aviso(e, codigo, t),
      limpiar: () => {
        if (!destino && !sale) salida.limpiar();
      },
    };
    return this.lanzar(c, e);
  }

  private async lanzar(c: Ctx, e: EnCurso): Promise<number> {
    const escrito = c.nombre;
    if (escrito.includes('/')) {
      const n = mirar(this, escrito);
      const m = /^(?:\/usr)?\/bin\/([^/]+)$/.exec(formatearRuta(this.resolver(escrito)));
      if (m && Object.hasOwn(COMANDOS_MOTOR, m[1])) c.nombre = m[1];
      else {
        const mal = !n.ok ? n.error : n.valor.tipo === 'carpeta' ? 'ES_CARPETA' : puede(n.valor, 1) ? null : 'DENEGADO';
        if (mal) {
          c.error(mal, `bash: ${escrito}: ${MENSAJE[mal]}`);
          return mal === 'NO_EXISTE' ? 127 : 126;
        }
        c.aula('NO_APRENDIDO', 'Ejecutar scripts se aprende más adelante.');
        return 126;
      }
    }
    const { nombre } = c;
    if (this.politica.estado(nombre).tipo === 'noAprendido' || FUTURAS.has(nombre)) {
      c.aula('NO_APRENDIDO', `«${nombre}» se aprende más adelante.`);
      return 127;
    }
    if (nombre === 'exit') {
      e.r.salir = true;
      return 0;
    }
    const orden = Object.hasOwn(COMANDOS_MOTOR, nombre) ? COMANDOS_MOTOR[nombre] : undefined;
    if (!orden && nombre !== 'cd' && nombre !== 'pwd') {
      if (FUERA.has(nombre)) c.aula('FUERA_DE_AULA', `«${nombre}» existe en Linux, pero no está en este simulador.`);
      else c.error('ORDEN_NO_ENCONTRADA', nombre === '' ? 'bash: : orden no encontrada' : mensajeNoEncontrada(nombre));
      return 127;
    }
    // `echo --help` escribe «--help»: es la única de las que hay que no tiene esa ayuda.
    if (nombre !== 'echo' && c.args.includes('--help') && (await ayudaDe(c, INTERNAS.has(nombre)))) return INTERNAS.has(nombre) ? 2 : 0;
    if (nombre === 'cd') return this.cd(c);
    if (nombre === 'pwd') {
      const mala = c.args.find((x) => /^-./.test(x) && !/^-[LP]+$/.test(x));
      if (mala) {
        c.error('OPCION_INCORRECTA', `bash: pwd: ${mala.slice(0, 2)}: opción inválida\npwd: uso: pwd [-LP]`);
        return 2;
      }
      c.escribir(`${formatearRuta(this.cwd)}\n`);
      return 0;
    }
    return orden!(c);
  }

  private cd(c: Ctx): number {
    const args = c.args[0] === '--' ? c.args.slice(1) : c.args;
    if (args.length > 1) {
      c.error('DEMASIADOS_ARGUMENTOS', 'bash: cd: demasiados argumentos');
      return 1;
    }
    let [a] = args;
    if (a === '-') {
      if (!this.anterior) {
        c.error('NO_EXISTE', 'bash: cd: OLDPWD no está establecido');
        return 1;
      }
      a = formatearRuta(this.anterior);
      c.escribir(`${a}\n`);
    } else if (a?.startsWith('-')) {
      c.error('OPCION_INCORRECTA', `bash: cd: ${a.slice(0, 2)}: opción inválida\ncd: uso: cd [-L|[-P [-e]]] [dir]`);
      return 2;
    }
    if (a === '') return 0;
    const ruta = this.resolver(a ?? CASA);
    const n = this.vfs.mirar(ruta);
    const mal = !n.ok ? n.error : n.valor.tipo !== 'carpeta' ? 'NO_ES_CARPETA' : puede(n.valor, 1) ? null : 'DENEGADO';
    if (mal) {
      c.error(mal, `bash: cd: ${a}: ${MENSAJE[mal]}`);
      return 1;
    }
    this.anterior = this.cwd;
    this.cwd = ruta;
    return 0;
  }

  /**
   * Tecla Tab. `anadir`: lo que se escribe tras el cursor. `opciones`: lo que enseña el segundo Tab
   * cuando hay varias posibilidades.
   */
  completar(linea: string): { anadir: string; opciones: string[] } {
    const nada = { anadir: '', opciones: [] };
    // Palabra en la que está el cursor, con sus comillas abiertas si las hay.
    let inicio = 0;
    let comilla = '';
    let palabra = '';
    let esOrden = true;
    let habia = false;
    for (let i = 0; i < linea.length; i++) {
      const x = linea[i];
      if (comilla) {
        if (x === comilla) comilla = '';
        else palabra += x;
      } else if (x === '\\') palabra += linea[++i] ?? '';
      else if (x === '"' || x === "'") {
        comilla = x;
        habia = true;
      } else if (/[\s;|&<>]/.test(x)) {
        if (palabra || habia) esOrden = false;
        if (/[;|&]/.test(x)) esOrden = true;
        else if (/[<>]/.test(x)) esOrden = false;
        palabra = '';
        habia = false;
        inicio = i + 1;
      } else palabra += x;
    }
    let posibles: { nombre: string; carpeta: boolean }[];
    let parte: string;
    if (esOrden && !palabra.includes('/')) {
      if (!palabra) return nada;
      parte = palabra;
      posibles = [...Object.keys(COMANDOS_MOTOR), 'cd', 'pwd', 'exit'].filter((o) => o.startsWith(parte) && this.politica.estado(o).tipo === 'disponible').map((nombre) => ({ nombre, carpeta: false }));
    } else {
      const corte = palabra.lastIndexOf('/') + 1;
      parte = palabra.slice(corte);
      const donde = palabra.slice(0, corte).replace(/^~\//, `${CASA}/`);
      const n = this.vfs.mirar(this.resolver(donde || '.'));
      if (!n.ok || n.valor.tipo !== 'carpeta' || !puede(n.valor, 4)) return nada;
      const orden = /([^\s;|&]+)\s[^;|&]*$/.exec(linea.slice(0, inicio))?.[1];
      const soloCarpetas = orden === 'cd' || orden === 'rmdir';
      posibles = [...n.valor.hijos.values()]
        .filter((h) => h.nombre.startsWith(parte) && (parte !== '' || !h.nombre.startsWith('.')) && (!soloCarpetas || h.tipo === 'carpeta'))
        .map((h) => ({ nombre: h.nombre, carpeta: h.tipo === 'carpeta' }));
    }
    if (!posibles.length) return nada;
    const escapar = (t: string) => (comilla ? t : t.replace(/[\s'"$&*()|;<>?[\]\\`!#]/g, '\\$&'));
    if (posibles.length === 1) {
      const [p] = posibles;
      return { anadir: escapar(p.nombre.slice(parte.length)) + (p.carpeta ? '/' : `${comilla} `), opciones: [] };
    }
    let comun = posibles[0].nombre;
    for (const p of posibles) while (!p.nombre.startsWith(comun)) comun = comun.slice(0, -1);
    return { anadir: escapar(comun.slice(parte.length)), opciones: posibles.map((p) => p.nombre + (p.carpeta ? '/' : '')).sort() };
  }
}
