// Shell: ejecuta líneas y scripts como lo haría bash (tuberías, redirecciones, variables, bucles, funciones)
// y guarda su estado. Las órdenes que cambian ese estado están en `internas.ts`.

import { ErrorCuenta, calcular } from './aritmetica';
import { COMANDOS_MOTOR, INTERNAS, SOLO_INTERNAS } from './comandos';
import { type Ctx, Fuente, MENSAJE, mirar as mirarDesde } from './comandos/comun';
import { ORDENES_SHELL } from './comandos/internas';
import { ayudaDe } from './comandos/sistema';
import { identidad } from './cuentas';
import { FUERA, mensajeNoEncontrada, paqueteQueFalta } from './conocidas';
import type { CodigoError } from './errores';
import { Estado } from './estado';
import { type Entorno, expandir, expandirPatron, expandirUna } from './expansion';
import { Historial } from './historial';
import type { Editor, Entrada, Interrupcion, Salida } from './io';
import { Analizador, type Lista, type Nodo, type Palabra, type Problema, type Redireccion, type Simple, type Tuberia, analizar } from './parser';
import { POLITICA_LIBRE, type Politica } from './politica';
import { guardarProcesos, procesos } from './procesos';
import { type RutaAbs, formatearRuta, resolverRuta, rutaAbsoluta } from './rutas';
import { EQUIPO, NEO } from './usuarios';
import type { Reloj, Vfs } from './vfs';

/** Algo que pasó durante una línea y que interesa al juego (logros). */
export type HechoLinea = { t: 'script'; ruta: string } | { t: 'interrupcion' };

export interface OpcionesShell {
  vfs: Vfs;
  /** Carpeta inicial. Debe existir. */
  cwdInicial: string;
  /** Foto de los shells abiertos (`Shell.foto()`), para seguir donde se estaba. */
  foto?: Estado[];
  politica?: Politica;
  /** Espera simulada. Las pruebas pasan una que no espera. */
  esperar?: (ms: number) => Promise<void>;
  /** Máximo de órdenes de una línea antes de pararla (bucles infinitos). */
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

/** De dónde lee y a dónde escribe una orden. */
export interface Flujos {
  /** `null`: el teclado. */
  entrada: Fuente | null;
  /** La salida va a la pantalla. */
  pantalla: boolean;
  escribir(texto: string, pintado?: string): void;
  error(texto: string): void;
}

/** Lo que recuerda una línea mientras se ejecuta. */
export interface EnCurso {
  o: OpcionesEjecucion;
  r: ResultadoLinea;
  pasos: number;
  maximo: number;
  esperar: (ms: number) => Promise<void>;
  /** En segundo plano: no hay teclado ni Ctrl+C. */
  fondo: boolean;
}

/** `exit`, `return`, `break` y `continue`. */
export class Salto extends Error {
  readonly t: 'exit' | 'return' | 'break' | 'continue';
  n: number;
  constructor(t: Salto['t'], n: number) {
    super(t);
    this.t = t;
    this.n = n;
  }
}
/** Ctrl+C. */
class Interrumpido extends Error {}
/** Un error de cuentas: bash abandona el resto de la línea. */
class Descarte extends Error {}
/** Se ha llegado al máximo de pasos. */
class SinFin extends Error {}

const mirar = (vfs: Vfs, cwd: RutaAbs, texto: string) => mirarDesde({ vfs, resolver: (t) => resolverRuta(t, cwd) }, texto);

const NOMBRES: Partial<Record<Nodo['t'], string>> = { si: 'if', para: 'for', contar: 'for', mientras: 'while', caso: 'case', funcion: 'function' };
const SENAL: Record<string, string> = { hecho: 'Hecho', terminado: 'Terminado', matado: 'Terminado (killed)' };

/** Devuelve a una variable el valor que tenía, o la quita si no existía. */
function reponer<T>(vars: Map<string, T>, nombre: string, valor: T | undefined): void {
  if (valor) vars.set(nombre, valor);
  else vars.delete(nombre);
}

export class Shell {
  readonly vfs: Vfs;
  readonly reloj: Reloj;
  readonly historial = new Historial();
  readonly politica: Politica;
  /** Los bash abiertos uno dentro de otro (`sudo su`, `bash`…). El último es el que atiende. */
  private pila: Estado[];
  private pid = 3650;
  private lineas = 0;
  /** Cuántas `$(…)` se han hecho. */
  private sustituciones = 0;
  private readonly espera: (ms: number) => Promise<void>;
  private readonly maximo: number;

  constructor(opciones: OpcionesShell) {
    this.vfs = opciones.vfs;
    this.reloj = opciones.vfs.reloj;
    this.politica = opciones.politica ?? POLITICA_LIBRE;
    this.espera = opciones.esperar ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
    this.maximo = opciones.maxPasosScript ?? 100_000;
    const cwd = rutaAbsoluta(opciones.cwdInicial);
    if (!this.vfs.esCarpeta(cwd)) throw new Error(`La carpeta inicial no existe: ${opciones.cwdInicial}`);
    this.pila = opciones.foto?.map((e) => e.copia()) ?? [Estado.deUsuario(this.vfs, identidad(this.vfs, NEO.usuario) ?? NEO, cwd)];
    if (!opciones.foto) this.pila[0].pid = this.pid - 2;
    this.pid = Math.max(this.pid, ...this.pila.map((e) => e.pid));
    this.vfs.quien = this.actual.quien;
  }

  private get actual(): Estado {
    return this.pila[this.pila.length - 1];
  }

  /** Copia de los bash abiertos, para `OpcionesShell.foto`. */
  foto(): Estado[] {
    return this.pila.map((e) => e.copia());
  }

  rutaActual(): RutaAbs {
    return this.actual.cwd;
  }

  nuevoPid(): number {
    this.pid = Math.max(this.pid, ...procesos(this.vfs).map((p) => p.pid)) + 1;
    return this.pid;
  }

  textoPrompt(): string {
    const e = this.actual;
    const signo = e.quien.uid === 0 ? '#' : '$';
    if (e.sh) return `${signo} `;
    const ruta = formatearRuta(e.cwd);
    const { casa } = e;
    const corta = ruta === casa || ruta.startsWith(`${casa}/`) ? `~${ruta.slice(casa.length)}` : ruta;
    return `${e.quien.usuario}@${EQUIPO}:${corta}${signo} `;
  }

  // ---------------------------------------------------------------- una línea del terminal

  async ejecutar(linea: string, opciones: OpcionesEjecucion): Promise<ResultadoLinea> {
    const r: ResultadoLinea = { codigos: [], salir: false, hechos: [] };
    const e: EnCurso = { o: opciones, r, pasos: 0, maximo: this.maximo, esperar: this.espera, fondo: false };
    const { salida } = opciones;
    this.lineas++;
    const est = this.actual;
    this.vfs.quien = est.quien;
    if (linea.trim() !== '') await this.leida(linea, est, e);
    this.vfs.quien = this.actual.quien;
    this.avisarTrabajos(salida);
    return r;
  }

  private async leida(linea: string, est: Estado, e: EnCurso): Promise<void> {
    const { salida, teclado } = e.o;
    const fl = this.flujosDe(e);
    let texto = linea;
    let a = analizar(texto);
    while (a.t === 'incompleta') {
      // Una orden que aún no se ha aprendido no se queda esperando más líneas.
      const futura = /^\s*(if|for|while|until|case|function)\b/.exec(texto)?.[1];
      if (futura && this.futura(futura === 'until' ? 'while' : futura, e)) return void (est.codigo = 1);
      salida.escribir('> ', 'stdout');
      const mas = (await teclado?.leerLinea()) ?? null;
      if (mas === null) {
        const corte = e.o.interrupcion?.pendiente === true;
        salida.escribir(corte ? '^C\n' : '\n', 'stdout');
        if (!corte) this.problema(a, texto, est, e, fl);
        est.codigo = corte ? 130 : 2;
        this.recordar(texto, e.o);
        return;
      }
      texto = a.union === '' ? texto.slice(0, -1) + mas : `${texto}\n${mas}`;
      a = analizar(texto);
    }
    this.recordar(texto, e.o);
    if (a.t !== 'ok') return this.problema(a, texto, est, e, fl);
    for (const t of a.lista)
      for (const n of t.ordenes) {
        const nombre = n.t === 'simple' ? (n.asignaciones.length ? '=' : null) : NOMBRES[n.t];
        if (nombre && this.futura(nombre, e)) return void (est.codigo = 1);
      }
    try {
      await this.lista(a.lista, est, fl, e);
    } catch (x) {
      if (x instanceof Salto) {
        if (x.t === 'exit') this.cerrar(x.n, e);
      } else if (x instanceof Interrumpido) {
        salida.escribir('^C\n', 'stdout');
        est.codigo = 130;
      } else if (x instanceof SinFin) {
        this.aviso(e, 'BUCLE_SIN_FIN', 'Esto no terminaba nunca, así que lo he parado. Revisa la condición del bucle.');
        est.codigo = 130;
      } else if (x instanceof RangeError) {
        this.aviso(e, 'BUCLE_SIN_FIN', 'Una función o un script se llama a sí mismo sin parar.');
        est.codigo = 1;
      } else if (!(x instanceof Descarte)) throw x;
    } finally {
      est.bucles = 0;
      est.locales = [];
    }
  }

  /** `exit`: cierra el bash que atiende. Si era el primero, el terminal. */
  private cerrar(codigo: number, e: EnCurso): void {
    if (this.pila.length === 1) e.r.salir = true;
    else {
      const { sh } = this.pila.pop()!;
      if (!sh) e.o.salida.escribir('exit\n', 'stdout');
    }
    this.actual.codigo = codigo & 255;
  }

  /** Abre un bash dentro del que hay y el terminal pasa a él. */
  abrir(est: Estado): void {
    est.pid = this.nuevoPid();
    est.script = null;
    est.nivel = 0;
    this.pila.push(est);
  }

  private futura(nombre: string, e: EnCurso): boolean {
    if (this.politica.estado(nombre).tipo !== 'noAprendido') return false;
    this.aviso(e, 'NO_APRENDIDO', nombre === '=' ? 'Las variables se aprenden más adelante.' : `«${nombre}» se aprende más adelante.`);
    return true;
  }

  private recordar(texto: string, o: OpcionesEjecucion): void {
    if (o.guardarEnHistorial === false) return;
    this.historial.agregar(texto.replace(/(\bthen|\bdo|\belse|\{|\||&&|;)?[ \t]*\n[ \t]*/g, (_, x?: string) => (x ? `${x} ` : '; ')));
  }

  private aviso(e: EnCurso, codigo: CodigoError, texto: string): void {
    e.r.codigos.push(codigo);
    e.o.salida.escribir(`[Aula] ${texto}\n`, 'aula');
  }

  private flujosDe(e: EnCurso): Flujos {
    return {
      entrada: null,
      pantalla: true,
      escribir: (t, pintado) => e.o.salida.escribir(t, 'stdout', pintado),
      error: (t) => e.o.salida.escribir(t, 'stderr'),
    };
  }

  /** Cómo empieza un error del propio bash: `bash: ` o `script.sh: línea 3: `. */
  private prefijo(est: Estado): string {
    if (est.script === null) return est.sh ? `sh: ${est.linea}: ` : 'bash: ';
    return est.sh ? `${est.script}: ${est.linea}: ` : `${est.script}: línea ${est.linea}: `;
  }

  private problema(p: Problema, texto: string, est: Estado, e: EnCurso, fl: Flujos): void {
    est.codigo = 2;
    if (p.t === 'futuro') {
      const v = /^\$\{/.test(p.que);
      this.aviso(e, 'FUERA_DE_AULA', `«${p.que}» existe en bash, pero no está en este simulador.${v ? '' : p.que.startsWith('[[') ? ' Usa los corchetes sencillos.' : ''}`);
      est.codigo = 1;
      return;
    }
    e.r.codigos.push('SINTAXIS');
    const donde = (n: number) => (est.script === null ? 'bash: ' : `${est.script}: línea ${n}: `);
    if (est.sh) {
      const que = p.t === 'mala' ? p.texto : p.t === 'incompleta' ? (p.busca ? 'Unterminated quoted string' : 'end of file unexpected') : `"${p.cerca}" unexpected`;
      const n = p.t === 'incompleta' ? texto.split('\n').length : p.linea;
      fl.error(`${est.script ?? 'sh'}: ${n}: Syntax error: ${que}\n`);
    } else if (p.t === 'mala') fl.error(`${donde(p.linea)}${p.texto}\n`);
    else if (p.t === 'incompleta') {
      if (p.busca) fl.error(`${donde(p.linea)}EOF inesperado mientras se buscaba un «${p.busca}» coincidente\n`);
      else fl.error(`${donde(texto.split('\n').length)}error sintáctico: no se esperaba el final del archivo\n`);
    } else {
      fl.error(`${donde(p.linea)}error de sintaxis cerca del elemento inesperado \`${p.cerca}'\n`);
      if (est.script !== null) fl.error(`${donde(p.linea)}\`${texto.split('\n')[p.linea - 1]}'\n`);
    }
  }

  private avisarTrabajos(salida: Salida): void {
    const est = this.actual;
    const vivos = new Set(procesos(this.vfs).map((p) => p.pid));
    for (const t of est.trabajos)
      if (t.estado === 'vivo' && !vivos.has(t.pid)) {
        t.estado = 'hecho';
        t.linea = 0;
      }
    const signo = (n: number) => (n === est.trabajos.at(-1)?.n ? '+' : n === est.trabajos.at(-2)?.n ? '-' : ' ');
    const listos = est.trabajos.filter((t) => t.estado !== 'vivo' && t.linea < this.lineas);
    for (const t of listos) salida.escribir(`[${t.n}]${signo(t.n)}  ${SENAL[t.estado].padEnd(24)}${t.texto}\n`, 'stdout');
    est.trabajos = est.trabajos.filter((t) => !listos.includes(t));
  }

  /** Marca como acabado el trabajo de un proceso que se ha matado. */
  trabajoMatado(est: Estado, pid: number, senal: number): void {
    const t = est.trabajos.find((x) => x.pid === pid);
    if (!t) return;
    t.estado = senal === 9 ? 'matado' : 'terminado';
    t.linea = this.lineas;
  }

  /** Los bash y scripts abiertos, para `ps`. */
  bashAbiertos(): { pid: number; ppid: number; usuario: string; orden: string }[] {
    return this.pila.map((e, i) => ({ pid: e.pid, ppid: i ? this.pila[i - 1].pid : 2288, usuario: e.quien.usuario, orden: i || e.sh ? (e.sh ? 'sh' : 'bash') : '-bash' }));
  }

  // ---------------------------------------------------------------- órdenes compuestas

  private async paso(e: EnCurso): Promise<void> {
    if (!e.fondo && e.o.interrupcion?.pendiente) throw new Interrumpido();
    if (++e.pasos > e.maximo) throw new SinFin();
    // De vez en cuando se deja respirar a la pantalla, para que un bucle no la bloquee.
    if (e.pasos % 100 === 0 && !e.fondo) await new Promise((r) => setTimeout(r, 0));
  }

  async lista(lista: Lista, est: Estado, fl: Flujos, e: EnCurso): Promise<number> {
    for (const t of lista) {
      if ((t.antes === '&&' && est.codigo !== 0) || (t.antes === '||' && est.codigo === 0)) continue;
      if (t.fondo) {
        await this.segundoPlano(t, est, fl, e);
        est.codigo = 0;
        continue;
      }
      const codigo = await this.tuberia(t.ordenes, est, fl, e);
      est.codigo = t.negada ? +(codigo === 0) : codigo;
    }
    return est.codigo;
  }

  /** Órdenes unidas por `|`: lo que saca una es la entrada de la siguiente. */
  private async tuberia(ordenes: Nodo[], est: Estado, fl: Flujos, e: EnCurso): Promise<number> {
    if (ordenes.length === 1) return this.nodo(ordenes[0], est, fl, e);
    let { entrada } = fl;
    let codigo = 0;
    for (const [i, orden] of ordenes.entries()) {
      const sale: string[] = [];
      const ultima = i === ordenes.length - 1;
      // Cada tramo es otro bash: lo que cambie (variables, carpeta) se pierde.
      const suyo = est.copia();
      codigo = await this.aparte(() => this.nodo(orden, suyo, { ...fl, entrada, ...(!ultima && { pantalla: false, escribir: (t: string) => void sale.push(t) }) }, e), suyo);
      this.vfs.quien = est.quien;
      entrada = new Fuente(sale.join(''));
    }
    return codigo;
  }

  /** Ejecuta algo en un bash aparte: `exit` solo cierra ese. */
  private async aparte(f: () => Promise<number>, est: Estado): Promise<number> {
    try {
      return await f();
    } catch (x) {
      if (x instanceof Salto) return x.t === 'exit' || x.t === 'return' ? x.n & 255 : est.codigo;
      if (x instanceof Descarte) return 1;
      throw x;
    }
  }

  private async nodo(n: Nodo, est: Estado, fl: Flujos, e: EnCurso): Promise<number> {
    await this.paso(e);
    if (n.t === 'simple') return this.simple(n, est, fl, e);
    est.linea = n.linea;
    if (n.redirecciones.length) {
      const con = await this.redirigir(n.redirecciones, est, fl, e);
      if (!con) return 1;
      fl = con;
    }
    const rastro = (t: string) => {
      if (est.traza) fl.error(`${est.traza} ${t}\n`);
    };
    switch (n.t) {
      case 'grupo':
        return this.lista(n.hacer, est, fl, e);
      case 'subshell': {
        const suyo = est.copia();
        return this.aparte(() => this.lista(n.hacer, suyo, fl, e), suyo);
      }
      case 'funcion':
        est.funciones.set(n.nombre, n.cuerpo);
        return 0;
      case 'cuentas': {
        const t = await expandirUna(n.cuenta, this.entorno(est, fl, e));
        rastro(`(( ${t.trim()} ))`);
        return +(this.cuenta(t, est, fl, e, '((: ') === 0);
      }
      case 'si':
        for (const r of n.ramas) if ((await this.lista(r.si, est, fl, e)) === 0) return this.lista(r.hacer, est, fl, e);
        return n.sino ? this.lista(n.sino, est, fl, e) : 0;
      case 'para': {
        const valores = n.palabras ? (await this.palabras(n.palabras, est, fl, e)) : est.args;
        const origen = n.palabras ? `for ${n.variable} in ${n.palabras.map(crudo).join(' ')}` : `for ${n.variable}`;
        let i = 0;
        return this.bucle(est, fl, e, n.hacer, async () => {
          if (i >= valores.length) return false;
          rastro(origen);
          est.escribir(n.variable, valores[i++]);
          return true;
        });
      }
      case 'contar': {
        const [a, b, c] = n.partes;
        const cuenta = async (p: Palabra) => {
          const t = await expandirUna(p, this.entorno(est, fl, e));
          rastro(`(( ${t.trim() || '1'} ))`);
          return t.trim() === '' ? 1 : this.cuenta(t, est, fl, e, '((: ');
        };
        await cuenta(a);
        let primera = true;
        return this.bucle(est, fl, e, n.hacer, async () => {
          if (!primera) await cuenta(c);
          primera = false;
          return (await cuenta(b)) !== 0;
        });
      }
      case 'mientras':
        return this.bucle(est, fl, e, n.hacer, async () => ((await this.lista(n.si, est, fl, e)) === 0) !== n.hasta);
      case 'caso': {
        const valor = await expandirUna(n.palabra, this.entorno(est, fl, e));
        rastro(`case ${crudo(n.palabra)} in`);
        for (const r of n.ramas)
          for (const p of r.patrones) if ((await expandirPatron(p, this.entorno(est, fl, e))).test(valor)) return r.hacer.length ? this.lista(r.hacer, est, fl, e) : 0;
        return 0;
      }
    }
  }

  private async bucle(est: Estado, fl: Flujos, e: EnCurso, hacer: Lista, sigue: () => Promise<boolean>): Promise<number> {
    let codigo = 0;
    est.bucles++;
    try {
      for (;;) {
        await this.paso(e);
        try {
          if (!(await sigue())) return codigo;
          codigo = await this.lista(hacer, est, fl, e);
        } catch (x) {
          if (!(x instanceof Salto) || (x.t !== 'break' && x.t !== 'continue')) throw x;
          if (x.n > 1 && est.bucles > 1) {
            x.n--;
            throw x;
          }
          if (x.t === 'break') return 0;
        }
      }
    } finally {
      est.bucles--;
    }
  }

  // ---------------------------------------------------------------- expansiones

  private entorno(est: Estado, fl: Flujos, e: EnCurso): Entorno {
    const especiales: Record<string, () => string> = {
      '?': () => String(est.codigo),
      '#': () => String(est.args.length),
      $: () => String(est.pid),
      '!': () => est.ultimoFondo,
      _: () => est.ultimaPalabra,
      '0': () => est.nombre,
      '-': () => 'himBHs',
      PWD: () => formatearRuta(est.cwd),
      RANDOM: () => String(Math.floor(Math.random() * 32768)),
      HOSTNAME: () => EQUIPO,
      UID: () => String(est.quien.uid),
      SECONDS: () => String(this.lineas),
    };
    return {
      vfs: this.vfs,
      cwd: est.cwd,
      casa: est.casa,
      valor: async (v, indice) => {
        if (/^[1-9]\d*$/.test(v)) return est.args[+v - 1] ?? '';
        if (indice === undefined && Object.hasOwn(especiales, v) && !(v === 'PWD' && est.vars.get(v)?.valor === '')) return especiales[v]();
        return est.leer(v, indice === undefined ? 0 : this.cuenta(await expandirUna(Analizador.palabraDe(`"${indice}"`), this.entorno(est, fl, e)), est, fl, e));
      },
      lista: (v) => {
        if (v === '@' || v === '*') return est.args;
        const x = est.vars.get(v);
        return x?.lista ? x.lista.filter((y) => y !== undefined) : x ? [x.valor] : [];
      },
      sustituir: async (orden) => {
        this.sustituciones++;
        const sale: string[] = [];
        const suyo = est.copia();
        if (suyo.traza) suyo.traza += '+';
        const a = new Analizador(orden, est.sh);
        const con = { ...fl, pantalla: false, escribir: (t: string) => void sale.push(t) };
        const codigo = await this.aparte(() => this.programa(a, orden, suyo, con, e), suyo);
        this.vfs.quien = est.quien;
        est.codigo = codigo;
        return sale.join('');
      },
      calcular: (t) => String(this.cuenta(t, est, fl, e)),
    };
  }

  /** Una cuenta. Si está mal, bash se deja el resto de la línea sin hacer. */
  private cuenta(texto: string, est: Estado, fl: Flujos, e: EnCurso, de = ''): number {
    try {
      return calcular(texto, { leer: (n, i) => est.leer(n, i), escribir: (n, v, i) => est.escribir(n, v, i) });
    } catch (x) {
      if (!(x instanceof ErrorCuenta)) throw x;
      e.r.codigos.push('CUENTA');
      fl.error(`${this.prefijo(est)}${de}${x.message}\n`);
      est.codigo = 1;
      throw new Descarte();
    }
  }

  private async palabras(p: Palabra[], est: Estado, fl: Flujos, e: EnCurso): Promise<string[]> {
    const env = this.entorno(est, fl, e);
    const r: string[] = [];
    for (const x of p) r.push(...(await expandir(x, env)));
    return r;
  }

  /** Prepara `<`, `>`, `>>` y `2>`: `>` vacía el fichero aunque la orden falle. `null` si algo va mal. */
  private async redirigir(lista: Redireccion[], est: Estado, fl: Flujos, e: EnCurso): Promise<Flujos | null> {
    const r = { ...fl };
    for (const x of lista) {
      const nombres = await expandir(x.destino, this.entorno(est, fl, e));
      const nombre = nombres[0] ?? '';
      const mal = (codigo: CodigoError, m: string) => {
        e.r.codigos.push(codigo);
        r.error(`${this.prefijo(est)}${nombre}: ${m}\n`);
        return null;
      };
      if (nombres.length !== 1) return mal('SINTAXIS', 'redireccionamiento ambiguo');
      if (x.modo === 'duplicar') {
        if (nombre === '1' && x.fd === 2) {
          const { escribir } = r;
          r.error = (t) => escribir(t);
        } else if (nombre === '2' && x.fd === 1) {
          const { error } = r;
          r.escribir = (t) => error(t);
          r.pantalla = false;
        }
        continue;
      }
      const ruta = resolverRuta(nombre, est.cwd);
      const nulo = formatearRuta(ruta) === '/dev/null';
      if (x.modo === 'leer') {
        const n = mirar(this.vfs, est.cwd, nombre);
        if (nulo) r.entrada = new Fuente('');
        else if (!n.ok) return mal(n.error, MENSAJE[n.error]);
        else if (n.valor.tipo === 'carpeta') r.entrada = new Fuente('', true);
        else {
          const t = this.vfs.leer(n.valor);
          if (!t.ok) return mal(t.error, MENSAJE[t.error]);
          r.entrada = new Fuente(t.valor);
        }
        continue;
      }
      if (!nulo) {
        const w = nombre === '' ? ({ ok: false, error: 'NO_EXISTE' } as const) : nombre.endsWith('/') ? ({ ok: false, error: 'ES_CARPETA' } as const) : this.vfs.escribir(ruta, '', x.modo === 'anadir');
        if (!w.ok) return mal(w.error, MENSAJE[w.error]);
      }
      const nodo = nulo ? null : this.vfs.buscar(ruta);
      const guardar = (t: string) => {
        if (nodo?.tipo !== 'fichero') return;
        nodo.contenido += t;
        nodo.mtime = this.reloj.ahora();
      };
      if (x.fd === 2) r.error = guardar;
      else {
        r.escribir = guardar;
        r.pantalla = false;
      }
    }
    return r;
  }

  // ---------------------------------------------------------------- órdenes simples

  private async simple(orden: Simple, est: Estado, fl: Flujos, e: EnCurso): Promise<number> {
    est.linea = orden.linea;
    const raro = orden.palabras.find((p) => p.some((x) => 'texto' in x && !x.citado && /\{[^{}\s]*(,|\.\.)[^{}\s]*\}/.test(x.texto)));
    if (raro) {
      this.aviso(e, 'FUERA_DE_AULA', 'Las llaves `{a,b}` existen en bash, pero no están en este simulador.');
      return 1;
    }
    const anterior = est.codigo;
    const palabras = await this.palabras(orden.palabras, est, fl, e);
    const con = orden.redirecciones.length ? await this.redirigir(orden.redirecciones, est, fl, e) : fl;
    if (!con) return 1;
    if (!palabras.length) {
      // Vale 0, salvo que se haya guardado la salida de una orden: entonces vale lo que valió ella.
      const antes = this.sustituciones;
      await this.asignar(orden, est, con, e);
      return this.sustituciones === antes ? 0 : est.codigo;
    }
    // `x=1 orden`: la variable solo vale para esa orden.
    let previas: [string, ReturnType<typeof est.vars.get>][] = [];
    if (orden.asignaciones.length) {
      previas = orden.asignaciones.map((a) => [a.nombre, est.vars.get(a.nombre)]);
      await this.asignar(orden, est, con, e);
      for (const [n] of previas) est.vars.get(n)!.exportada = true;
    }
    if (est.traza) con.error(`${est.traza} ${palabras.map(citada).join(' ')}\n`);
    est.codigo = anterior;
    const codigo = await this.lanzar(palabras, est, con, e);
    for (const [n, v] of previas) reponer(est.vars, n, v);
    est.ultimaPalabra = palabras[palabras.length - 1];
    this.vfs.quien = est.quien;
    if (!e.fondo && e.o.interrupcion?.pendiente) throw new Interrumpido();
    return codigo;
  }

  private async asignar(orden: Simple, est: Estado, fl: Flujos, e: EnCurso): Promise<void> {
    for (const a of orden.asignaciones) {
      const env = this.entorno(est, fl, e);
      if (a.lista) {
        const nuevos = await this.palabras(a.lista, est, fl, e);
        const viejos = a.anadir ? env.lista(a.nombre) : [];
        est.vars.set(a.nombre, { valor: '', lista: [...viejos, ...nuevos], exportada: false });
        if (est.traza) fl.error(`${est.traza} ${a.nombre}=(${nuevos.map(citada).join(' ')})\n`);
        continue;
      }
      const valor = await expandirUna(a.valor, env);
      const indice = a.indice ? this.cuenta(await expandirUna(a.indice, env), est, fl, e) : undefined;
      est.escribir(a.nombre, a.anadir ? est.leer(a.nombre, indice) + valor : valor, indice);
      if (est.traza) fl.error(`${est.traza} ${a.nombre}${indice === undefined ? '' : `[${indice}]`}=${valor === '' ? '' : citada(valor)}\n`);
      if (a.nombre === 'PWD') continue;
    }
  }

  /** El entorno con el que trabaja una orden. */
  contexto(palabras: string[], est: Estado, fl: Flujos, e: EnCurso): Ctx {
    const { teclado, interrupcion, editor, altoTerminal = 24, anchoTerminal = 80 } = e.o;
    const [nombre, ...args] = palabras;
    return {
      nombre,
      args,
      vfs: this.vfs,
      cwd: est.cwd,
      fuente: fl.entrada,
      aPantalla: fl.pantalla,
      alto: altoTerminal,
      ancho: anchoTerminal,
      teclado: e.fondo ? undefined : teclado,
      interrupcion: e.fondo ? undefined : interrupcion,
      editor,
      prefijo: this.prefijo(est),
      shell: this,
      estado: est,
      resolver: (t) => resolverRuta(t, est.cwd),
      escribir: fl.escribir,
      error: (codigo, t) => {
        e.r.codigos.push(codigo);
        if (t) fl.error(`${t}\n`);
      },
      avisar: (t) => fl.error(`${t}\n`),
      nota: (t) => e.o.salida.escribir(`[Aula] ${t}\n`, 'aula'),
      aula: (codigo, t) => this.aviso(e, codigo, t),
      limpiar: () => {
        if (fl.pantalla) e.o.salida.limpiar();
      },
      preguntar: (t) => e.o.salida.escribir(t, 'stdout'),
      esperar: async (ms) => {
        for (let queda = ms; queda > 0; queda -= 100) {
          if (!e.fondo && interrupcion?.pendiente) return false;
          await e.esperar(Math.min(100, queda));
        }
        return e.fondo || !interrupcion?.pendiente;
      },
      lanzar: (otras, quien) => this.como(quien ?? est.quien, est, otras, fl, e),
      script: (nombreScript, texto, resto, o) => this.script(nombreScript, texto, resto, est, fl, e, o),
      incluir: (nombreScript, texto, resto) => this.incluir(nombreScript, texto, resto, est, fl, e),
      hecho: (h) => e.r.hechos.push(h),
      cerrarTerminal: () => {
        e.r.salir = true;
      },
    };
  }

  /** Ejecuta otra orden con otra identidad (`sudo`). */
  private async como(quien: Estado['quien'], est: Estado, palabras: string[], fl: Flujos, e: EnCurso): Promise<number> {
    const otro = est.copia();
    otro.quien = quien;
    otro.funciones.clear();
    otro.trabajos = est.trabajos;
    if (quien !== est.quien) for (const [n, v] of [['HOME', quien.uid ? `/home/${quien.usuario}` : '/root'], ['USER', quien.usuario], ['LOGNAME', quien.usuario]]) otro.vars.set(n, { valor: v, exportada: true });
    this.vfs.quien = quien;
    try {
      return await this.aparte(() => this.lanzar(palabras, otro, fl, e, true), otro);
    } finally {
      this.vfs.quien = est.quien;
    }
  }

  /** `externa`: la lanza `sudo`, que solo conoce programas. */
  private async lanzar(palabras: string[], est: Estado, fl: Flujos, e: EnCurso, externa = false): Promise<number> {
    this.vfs.quien = est.quien;
    const c = this.contexto(palabras, est, fl, e);
    const escrito = c.nombre;
    const funcion = externa ? undefined : est.funciones.get(escrito);
    if (funcion) return this.funcion(funcion, c.args, est, fl, e);
    let ruta = escrito.includes('/') ? escrito : null;
    if (ruta !== null) {
      const m = /^(?:\/usr)?\/s?bin\/([^/]+)$/.exec(formatearRuta(c.resolver(ruta)));
      if (m && (Object.hasOwn(COMANDOS_MOTOR, m[1]) || Object.hasOwn(ORDENES_SHELL, m[1]))) {
        c.nombre = m[1];
        ruta = null;
      }
    }
    const { nombre } = c;
    if (ruta === null) {
      const esDelShell = Object.hasOwn(ORDENES_SHELL, nombre) && !(externa && SOLO_INTERNAS.has(nombre));
      const orden = esDelShell ? ORDENES_SHELL[nombre] : Object.hasOwn(COMANDOS_MOTOR, nombre) ? COMANDOS_MOTOR[nombre] : undefined;
      if (est.script === null && this.futura(nombre, e)) return 127;
      const paquete = paqueteQueFalta(this.vfs, nombre);
      if (orden && !paquete) {
        const conAyuda = !['echo', 'test', '[', 'true', 'false', ':'].includes(nombre);
        if (conAyuda && c.args.includes('--help') && (await ayudaDe(c, INTERNAS.has(nombre)))) return INTERNAS.has(nombre) ? 2 : 0;
        return orden(c);
      }
      ruta = this.enElPath(nombre, est);
      if (ruta === null) {
        if (paquete && est.script === null && !externa) c.error('ORDEN_NO_ENCONTRADA', paquete);
        else if (externa) c.error('ORDEN_NO_ENCONTRADA', `sudo: ${nombre}: orden no encontrada`);
        else if (FUERA.has(nombre)) c.aula('FUERA_DE_AULA', `«${nombre}» existe en Linux, pero no está en este simulador.`);
        else if (est.sh) c.error('ORDEN_NO_ENCONTRADA', `${c.prefijo}${nombre}: not found`);
        else c.error('ORDEN_NO_ENCONTRADA', nombre === '' || est.script !== null ? `${c.prefijo}${nombre}: orden no encontrada` : mensajeNoEncontrada(nombre));
        return externa ? 1 : 127;
      }
    }
    return this.fichero(ruta, c, est);
  }

  /** Un script del alumno en una carpeta de `$PATH`. */
  private enElPath(nombre: string, est: Estado): string | null {
    if (!nombre) return null;
    for (const d of est.leer('PATH').split(':')) {
      const n = d ? this.vfs.mirar(resolverRuta(`${d}/${nombre}`, est.cwd)) : null;
      if (n?.ok && n.valor.tipo === 'fichero' && this.vfs.puede(n.valor, 1) && !n.valor.contenido.startsWith('\x7fELF')) return `${d}/${nombre}`;
    }
    return null;
  }

  /** Ejecuta un fichero por su ruta: `./saluda.sh`. */
  private async fichero(ruta: string, c: Ctx, est: Estado): Promise<number> {
    const n = mirar(this.vfs, est.cwd, ruta);
    const mal = !n.ok ? n.error : n.valor.tipo === 'carpeta' ? 'ES_CARPETA' : this.vfs.puede(n.valor, 1) ? null : 'DENEGADO';
    if (mal || !n.ok || n.valor.tipo !== 'fichero') {
      c.error(mal === 'DENEGADO' ? 'SIN_X' : (mal ?? 'NO_EXISTE'), `${c.prefijo}${ruta}: ${MENSAJE[mal ?? 'NO_EXISTE']}`);
      return mal === 'NO_EXISTE' ? 127 : 126;
    }
    const t = this.vfs.leer(n.valor);
    const interprete = /^#![ \t]*(\S+)(?:[ \t]+(\S+))?/.exec(n.valor.contenido);
    const cual = interprete ? (/\/env$/.test(interprete[1]) ? (interprete[2] ?? '') : (interprete[1].split('/').pop() ?? '')) : 'bash';
    if (/^#![^\n]*\r/.test(n.valor.contenido) || (interprete && !interprete[1].startsWith('/'))) {
      c.error('INTERPRETE', `${c.prefijo}${ruta}: no se puede ejecutar: no se ha encontrado el fichero requerido`);
      return 127;
    }
    if (cual !== 'bash' && cual !== 'sh') {
      if (interprete && !this.vfs.buscar(resolverRuta(interprete[1], est.cwd))) {
        c.error('INTERPRETE', `${c.prefijo}${ruta}: ${interprete[1]}: intérprete erróneo: ${MENSAJE.NO_EXISTE}`);
        return 126;
      }
      c.aula('FUERA_DE_AULA', `Este simulador solo ejecuta scripts de bash y de sh, y este pide «${cual || interprete?.[1]}».`);
      return 126;
    }
    if (!t.ok) {
      c.error('DENEGADO', `${cual === 'sh' ? 'sh: 0: cannot open' : `/bin/bash:`} ${ruta}: ${MENSAJE.DENEGADO}`);
      return 126;
    }
    return c.script(ruta, t.valor, c.args, { sh: cual === 'sh' });
  }

  private async funcion(cuerpo: Nodo, args: string[], est: Estado, fl: Flujos, e: EnCurso): Promise<number> {
    const antes = est.args;
    const { bucles } = est;
    est.args = args;
    est.bucles = 0;
    est.locales.push(new Map());
    if (est.locales.length > 200) throw new RangeError('recursión');
    try {
      return await this.nodo(cuerpo, est, fl, e);
    } catch (x) {
      if (x instanceof Salto && x.t === 'return') return x.n & 255;
      throw x;
    } finally {
      for (const [n, v] of est.locales.pop() ?? []) reponer(est.vars, n, v);
      est.args = antes;
      est.bucles = bucles;
    }
  }

  /** Un script en su propio bash. */
  private async script(nombre: string, texto: string, args: string[], est: Estado, fl: Flujos, e: EnCurso, o: { sh?: boolean; traza?: boolean; eco?: boolean } = {}): Promise<number> {
    const suyo = est.hijo(nombre, args);
    if (suyo.nivel > 100) throw new RangeError('recursión');
    suyo.script = nombre;
    suyo.sh = o.sh ?? false;
    suyo.traza = o.traza ? '+' : '';
    suyo.pid = this.nuevoPid();
    e.r.hechos.push({ t: 'script', ruta: formatearRuta(resolverRuta(nombre, est.cwd)) });
    const codigo = await this.aparte(() => this.programa(new Analizador(texto, suyo.sh), texto, suyo, fl, e, o.eco), suyo);
    this.vfs.quien = est.quien;
    return codigo;
  }

  /** `source`: las órdenes del fichero, en este mismo bash. */
  private async incluir(nombre: string, texto: string, args: string[], est: Estado, fl: Flujos, e: EnCurso): Promise<number> {
    const antes = { script: est.script, args: est.args, incluido: est.incluido, linea: est.linea };
    est.script = nombre;
    est.incluido = true;
    if (args.length) est.args = args;
    if (++est.nivel > 100) throw new RangeError('recursión');
    e.r.hechos.push({ t: 'script', ruta: formatearRuta(resolverRuta(nombre, est.cwd)) });
    try {
      return await this.programa(new Analizador(texto), texto, est, fl, e);
    } catch (x) {
      if (x instanceof Salto && x.t === 'return') return x.n & 255;
      throw x;
    } finally {
      est.nivel--;
      Object.assign(est, antes);
    }
  }

  /** Orden a orden, como bash: lo que va antes de un error de sintaxis se ejecuta. */
  private async programa(a: Analizador, texto: string, est: Estado, fl: Flujos, e: EnCurso, eco = false): Promise<number> {
    let desde = 0;
    for (;;) {
      const r = a.siguiente();
      if (eco) {
        const hasta = r.t === 'fin' ? texto.length : a.posicion;
        const fin = texto.indexOf('\n', Math.max(desde, hasta - 1));
        const hastaFin = r.t === 'orden' && fin >= 0 ? fin + 1 : texto.length;
        fl.error(texto.slice(desde, hastaFin));
        desde = hastaFin;
      }
      if (r.t === 'fin') return est.codigo;
      if (r.t !== 'orden') {
        this.problema(r, texto, est, e, fl);
        return est.codigo;
      }
      try {
        await this.lista(r.lista, est, fl, e);
      } catch (x) {
        if (!(x instanceof Descarte)) throw x;
      }
    }
  }

  // ---------------------------------------------------------------- segundo plano

  /**
   * `orden &`. Las que duran (`sleep`, `ping`…) quedan como un proceso hasta su hora; las demás se hacen del todo
   * antes de seguir. Un script que no acaba nunca se queda también como proceso.
   */
  private async segundoPlano(t: Tuberia, est: Estado, fl: Flujos, e: EnCurso): Promise<void> {
    const pid = this.nuevoPid();
    const n = Math.max(0, ...est.trabajos.map((x) => x.n)) + 1;
    const interactivo = est.script === null;
    est.ultimoFondo = String(pid);
    if (interactivo) fl.error(`[${n}] ${pid}\n`);
    const [unica] = t.ordenes;
    const palabras = t.ordenes.length === 1 && unica.t === 'simple' ? await this.palabras(unica.palabras, est, fl, e) : [];
    const ahora = this.reloj.ahora().getTime();
    const anotar = (orden: string, segundos: number) =>
      guardarProcesos(this.vfs, [...procesos(this.vfs), { pid, ppid: est.pid, usuario: est.quien.usuario, tty: 'pts/0', estado: 'S', inicio: ahora, fin: segundos ? ahora + segundos * 1000 : 0, tiempo: 0, cpu: 0, memoria: 2048, caracter: '', orden }]);
    const trabajo = { n, pid, texto: t.texto, estado: 'vivo' as 'vivo' | 'hecho', linea: 0 };
    if (interactivo) est.trabajos.push(trabajo);
    if (palabras[0] === 'sleep' && /^\d+(\.\d+)?$/.test(palabras[1] ?? '')) return anotar(palabras.join(' '), Number(palabras[1]));
    if (['ping', 'top', 'nano', 'cat', 'more', 'man'].includes(palabras[0]) && !palabras.includes('-c') && palabras.length < 3) return anotar(palabras.join(' '), 0);
    const suyo = est.copia();
    suyo.trabajos = [];
    const otro: EnCurso = { ...e, pasos: 0, maximo: 3000, fondo: true, esperar: async () => {} };
    try {
      await this.aparte(() => this.tuberia(t.ordenes, suyo, { ...fl, entrada: new Fuente('') }, otro), suyo);
      trabajo.estado = 'hecho';
    } catch (x) {
      if (!(x instanceof SinFin)) throw x;
      anotar(palabras.length ? (palabras[0].includes('/') ? `/bin/bash ${palabras.join(' ')}` : palabras.join(' ')) : 'bash', 0);
    }
    this.vfs.quien = est.quien;
  }

  // ---------------------------------------------------------------- tecla Tab

  /**
   * Tecla Tab. `anadir`: lo que se escribe tras el cursor. `opciones`: lo que enseña el segundo Tab
   * cuando hay varias posibilidades.
   */
  completar(linea: string): { anadir: string; opciones: string[] } {
    const est = this.actual;
    this.vfs.quien = est.quien;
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
        // Tras `sudo` va otra orden.
        if (palabra || habia) esOrden = esOrden && palabra === 'sudo';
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
      const todas = new Set([...Object.keys(COMANDOS_MOTOR), ...Object.keys(ORDENES_SHELL), ...est.funciones.keys()]);
      posibles = [...todas].filter((o) => o.startsWith(parte) && /^\w/.test(o) && this.politica.estado(o).tipo === 'disponible' && !paqueteQueFalta(this.vfs, o)).map((nombre) => ({ nombre, carpeta: false }));
    } else {
      const corte = palabra.lastIndexOf('/') + 1;
      parte = palabra.slice(corte);
      const donde = palabra.slice(0, corte).replace(/^~\//, `${est.casa}/`);
      const n = this.vfs.mirar(resolverRuta(donde || '.', est.cwd));
      if (!n.ok || n.valor.tipo !== 'carpeta' || !this.vfs.puede(n.valor, 4)) return nada;
      const orden = /([^\s;|&]+)\s[^;|&]*$/.exec(linea.slice(0, inicio))?.[1];
      const soloCarpetas = orden === 'cd' || orden === 'rmdir';
      posibles = [...n.valor.hijos.values()]
        .filter((h) => h.nombre.startsWith(parte) && (parte !== '' || !h.nombre.startsWith('.')) && (!soloCarpetas || h.tipo === 'carpeta') && (!esOrden || h.tipo === 'carpeta' || this.vfs.puede(h, 1)))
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

/** Como la enseña `bash -x`: entre comillas simples si lleva espacios u otros signos. */
const citada = (t: string): string => (t !== '' && /^[\wáéíóúüñÁÉÍÓÚÜÑ@%+=:,./¿¡-]+$/.test(t) ? t : `'${t.replace(/'/g, "'\\''")}'`);

/** La palabra tal como se escribió, más o menos, para `bash -x`. */
const crudo = (p: Palabra): string =>
  p
    .map((x) => {
      const t = 'texto' in x ? x.texto : 'variable' in x ? `$${x.variable.length > 1 && x.indice !== undefined ? `{${x.variable}[${x.indice}]}` : x.variable}` : 'sustituir' in x ? `\`${x.sustituir}\`` : `$((${crudo(x.cuenta)}))`;
      return 'texto' in x && x.citado && t !== '' ? `"${t}"` : t;
    })
    .join('')
    .replace(/""/g, '');
