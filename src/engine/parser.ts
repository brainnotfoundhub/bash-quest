// Analizador de bash: palabras, comillas, expansiones, tuberías, redirecciones y órdenes compuestas
// (`if`, `for`, `while`, `case`, funciones). Lee una orden completa cada vez, como hace bash con un script:
// lo que hay antes de un error de sintaxis ya se ha ejecutado.

/** Trozo de una palabra. `citado`: iba entre comillas o tras `\`, así que no se expande como comodín. */
export type Trozo =
  | { texto: string; citado: boolean }
  /** `$x`, `${x[1]}`, `${#x}`. */
  | { variable: string; citado: boolean; indice?: string; largo?: boolean }
  /** `$(…)` y `` `…` `` */
  | { sustituir: string; citado: boolean }
  /** `$((…))` y `$[…]` */
  | { cuenta: Palabra; citado: boolean };
export type Palabra = Trozo[];

export interface Redireccion {
  fd: 0 | 1 | 2;
  modo: 'leer' | 'escribir' | 'anadir' | 'duplicar';
  destino: Palabra;
}

export interface Asignacion {
  nombre: string;
  indice?: Palabra;
  valor: Palabra;
  /** `x=(a b c)` */
  lista?: Palabra[];
  anadir: boolean;
}

export interface Simple {
  t: 'simple';
  linea: number;
  asignaciones: Asignacion[];
  palabras: Palabra[];
  redirecciones: Redireccion[];
}

export type Compuesta = { linea: number; redirecciones: Redireccion[] } & (
  | { t: 'si'; ramas: { si: Lista; hacer: Lista }[]; sino: Lista | null }
  | { t: 'para'; variable: string; palabras: Palabra[] | null; hacer: Lista }
  | { t: 'contar'; partes: [Palabra, Palabra, Palabra]; hacer: Lista }
  | { t: 'mientras'; hasta: boolean; si: Lista; hacer: Lista }
  | { t: 'caso'; palabra: Palabra; ramas: { patrones: Palabra[]; hacer: Lista }[] }
  | { t: 'funcion'; nombre: string; cuerpo: Nodo }
  | { t: 'grupo'; hacer: Lista }
  | { t: 'subshell'; hacer: Lista }
  | { t: 'cuentas'; cuenta: Palabra }
);

export type Nodo = Simple | Compuesta;

/** `antes`: qué une esta tubería con la anterior. `fondo`: termina en `&`. */
export interface Tuberia {
  antes: ';' | '&&' | '||';
  ordenes: Nodo[];
  negada: boolean;
  fondo: boolean;
  /** Tal como se escribió. */
  texto: string;
}
export type Lista = Tuberia[];

export type Problema =
  /** Falta algo: bash pide otra línea con `> `. `union`: cómo se pega a la siguiente. `busca`: comilla o paréntesis sin cerrar. */
  | { t: 'incompleta'; union: '\n' | ''; busca?: string; linea: number }
  | { t: 'sintaxis'; cerca: string; linea: number }
  /** Error con su propio texto. */
  | { t: 'mala'; texto: string; linea: number }
  /** Existe en bash, pero no en este simulador. */
  | { t: 'futuro'; que: string; linea: number };

type Ficha = { ini: number } & (
  | { t: 'fin' }
  | { t: 'nl' }
  | { t: 'op'; op: string }
  | { t: 'redir'; fd: 0 | 1 | 2; modo: Redireccion['modo']; crudo: string }
  | { t: 'palabra'; palabra: Palabra; crudo: string }
);

class Fallo extends Error {
  readonly problema: Problema;
  constructor(problema: Problema) {
    super(problema.t);
    this.problema = problema;
  }
}

const OPERADORES = ['&&', '||', ';;', ';', '|', '&', '(', ')'];
const RESERVADAS = new Set(['then', 'elif', 'else', 'fi', 'do', 'done', 'esac', '}']);
const META = /[ \t\n;|&<>()]/;
const IDENTIFICADOR = /^[A-Za-z_]\w*$/;

export class Analizador {
  private readonly s: string;
  /** `sh` en Ubuntu es dash: no entiende `$[ ]`, `for (( ))`, `function` ni listas. */
  private readonly sh: boolean;
  private i = 0;
  private vista: Ficha | null = null;

  constructor(texto: string, sh = false) {
    this.s = texto;
    this.sh = sh;
  }

  /** Posición tras la última orden leída. */
  get posicion(): number {
    return this.vista ? this.vista.ini : this.i;
  }

  linea(pos = this.i): number {
    let n = 1;
    for (let k = 0; k < pos && k < this.s.length; k++) if (this.s[k] === '\n') n++;
    return n;
  }

  /** La siguiente orden (hasta el final de su línea). */
  siguiente(): { t: 'orden'; lista: Lista } | { t: 'fin' } | Problema {
    try {
      while (this.mirar().t === 'nl') this.tomar();
      if (this.mirar().t === 'fin') return { t: 'fin' };
      const lista = this.lista(true);
      const f = this.mirar();
      if (f.t !== 'nl' && f.t !== 'fin') this.inesperado(f);
      if (f.t === 'nl') this.vista = null;
      return { t: 'orden', lista };
    } catch (e) {
      if (e instanceof Fallo) return e.problema;
      throw e;
    }
  }

  // ---------------------------------------------------------------- fichas

  private falta(busca?: string, desde = this.i, union: '\n' | '' = '\n'): never {
    throw new Fallo({ t: 'incompleta', union, busca, linea: this.linea(desde) });
  }

  private futuro(que: string): never {
    throw new Fallo({ t: 'futuro', que, linea: this.linea() });
  }

  private inesperado(f: Ficha): never {
    if (f.t === 'fin') this.falta();
    throw new Fallo({ t: 'sintaxis', cerca: f.t === 'nl' ? 'newline' : f.t === 'op' ? f.op : f.crudo, linea: this.linea(f.ini) });
  }

  private mirar(): Ficha {
    return (this.vista ??= this.leer());
  }

  private tomar(): Ficha {
    const f = this.mirar();
    this.vista = null;
    return f;
  }

  private leer(): Ficha {
    const { s } = this;
    for (;;) {
      if (s[this.i] === ' ' || s[this.i] === '\t') this.i++;
      else if (s[this.i] === '\\' && s[this.i + 1] === '\n') this.i += 2;
      else if (s[this.i] === '#') while (this.i < s.length && s[this.i] !== '\n') this.i++;
      else break;
    }
    const ini = this.i;
    if (ini >= s.length) return { t: 'fin', ini };
    if (s[ini] === '\n') {
      this.i++;
      return { t: 'nl', ini };
    }
    const redir = /^([012]?)(>>|>&|<<|<\(|>\(|<&|>\||>|<)/.exec(s.slice(ini, ini + 4));
    if (redir) {
      const [todo, n, signo] = redir;
      if (['<<', '<(', '>(', '<&', '>|'].includes(signo)) this.futuro(signo);
      this.i += todo.length;
      const modo = signo === '<' ? 'leer' : signo === '>>' ? 'anadir' : signo === '>&' ? 'duplicar' : 'escribir';
      return { t: 'redir', ini, fd: (n ? Number(n) : signo === '<' ? 0 : 1) as 0 | 1 | 2, modo, crudo: signo };
    }
    if (s.startsWith('&>', ini)) this.futuro('&>');
    const op = OPERADORES.find((o) => s.startsWith(o, ini));
    if (op) {
      this.i += op.length;
      return { t: 'op', op, ini };
    }
    const palabra = this.palabra();
    return { t: 'palabra', palabra, crudo: s.slice(ini, this.i), ini };
  }

  /** Texto hasta el cierre de un paréntesis abierto en `this.i - 1`. Deja `this.i` tras el cierre. */
  private hasta(cierre: string, abre: string, desde: number): string {
    const { s } = this;
    const ini = this.i;
    let nivel = 1;
    for (; this.i < s.length; this.i++) {
      const c = s[this.i];
      if (c === '\\') this.i++;
      else if (c === "'" || c === '"') {
        const f = s.indexOf(c, this.i + 1);
        if (f < 0) this.falta(c, desde);
        this.i = f;
      } else if (c === abre) nivel++;
      else if (c === cierre && --nivel === 0) return s.slice(ini, this.i++);
    }
    return this.falta(cierre, desde);
  }

  private palabra(): Palabra {
    const { s } = this;
    const trozos: Palabra = [];
    const anadir = (texto: string, citado: boolean) => {
      const u = trozos[trozos.length - 1];
      if (u && 'texto' in u && u.citado === citado) u.texto += texto;
      else trozos.push({ texto, citado });
    };
    while (this.i < s.length && !META.test(s[this.i])) {
      const c = s[this.i];
      if (c === '\\') {
        if (this.i + 1 >= s.length) this.falta(undefined, this.i, '');
        if (s[this.i + 1] !== '\n') anadir(s[this.i + 1], true);
        this.i += 2;
      } else if (c === "'") {
        const f = s.indexOf("'", this.i + 1);
        if (f < 0) this.falta("'");
        anadir(s.slice(this.i + 1, f), true);
        this.i = f + 1;
      } else if (c === '"') {
        const desde = this.i++;
        anadir('', true);
        for (;;) {
          if (this.i >= s.length) this.falta('"', desde);
          const d = s[this.i];
          if (d === '"') break;
          if (d === '\\' && '"\\$`\n'.includes(s[this.i + 1] ?? ' ')) {
            if (s[this.i + 1] !== '\n') anadir(s[this.i + 1], true);
            this.i += 2;
          } else if (d === '$' || d === '`') this.expansion(trozos, true, anadir);
          else {
            anadir(d, true);
            this.i++;
          }
        }
        this.i++;
      } else if (c === '$' || c === '`') this.expansion(trozos, false, anadir);
      else {
        anadir(c, false);
        this.i++;
      }
    }
    return trozos;
  }

  /** Lee lo que empieza por `$` o `` ` ``. */
  private expansion(trozos: Palabra, citado: boolean, anadir: (t: string, citado: boolean) => void): void {
    const { s } = this;
    const desde = this.i;
    if (s[desde] === '`') {
      let r = '';
      this.i++;
      for (; s[this.i] !== '`'; this.i++) {
        if (this.i >= s.length) this.falta('`', desde);
        if (s[this.i] === '\\' && '\\`$'.includes(s[this.i + 1] ?? ' ')) this.i++;
        r += s[this.i];
      }
      this.i++;
      trozos.push({ sustituir: r, citado });
      return;
    }
    if (s.startsWith('$((', desde)) {
      this.i += 3;
      const dentro = this.hasta(')', '(', desde);
      if (this.i >= s.length) this.falta(')', desde);
      if (s[this.i] !== ')') this.futuro('$( ( ) )');
      this.i++;
      trozos.push({ cuenta: enComillas(dentro), citado });
      return;
    }
    if (s.startsWith('$(', desde)) {
      this.i += 2;
      trozos.push({ sustituir: this.hasta(')', '(', desde), citado });
      return;
    }
    if (s.startsWith('$[', desde) && !this.sh) {
      this.i += 2;
      trozos.push({ cuenta: enComillas(this.hasta(']', '[', desde)), citado });
      return;
    }
    if (s.startsWith('${', desde)) {
      const m = /^\$\{(#?)(\w+|[?@*$_!#])(?:\[([^\]]*)\])?\}/.exec(s.slice(desde));
      if (!m) {
        if (s.indexOf('}', desde) < 0) this.falta('}', desde);
        this.futuro(s.slice(desde, s.indexOf('}', desde) + 1));
      }
      this.i += m[0].length;
      trozos.push({ variable: m[2], citado, ...(m[3] !== undefined && { indice: m[3] }), ...(m[1] && { largo: true }) });
      return;
    }
    const m = /^\$([A-Za-z_]\w*|[?#@*$!0-9-])/.exec(s.slice(desde, desde + 80));
    this.i += m ? m[0].length : 1;
    if (m) trozos.push({ variable: m[1], citado });
    else anadir('$', citado);
  }

  // ---------------------------------------------------------------- órdenes

  private saltarLineas(): void {
    while (this.mirar().t === 'nl') this.tomar();
  }

  private esReservada(f: Ficha): f is Ficha & { t: 'palabra' } {
    return f.t === 'palabra' && RESERVADAS.has(f.crudo);
  }

  /** `linea`: solo hasta el final de la línea (nivel superior). */
  private lista(linea = false): Lista {
    const r: Lista = [];
    let antes: Tuberia['antes'] = ';';
    if (!linea) this.saltarLineas();
    for (;;) {
      const ini = this.mirar().ini;
      const { ordenes, negada } = this.tuberia();
      const fin = this.mirar();
      const t: Tuberia = { antes, ordenes, negada, fondo: false, texto: this.s.slice(ini, fin.ini).trim() };
      r.push(t);
      if (fin.t === 'op' && (fin.op === '&&' || fin.op === '||')) {
        this.tomar();
        antes = fin.op;
        this.saltarLineas();
        continue;
      }
      antes = ';';
      if (fin.t === 'op' && (fin.op === ';' || fin.op === '&')) {
        this.tomar();
        t.fondo = fin.op === '&';
      } else if (fin.t !== 'nl') return r;
      if (!linea) this.saltarLineas();
      const f = this.mirar();
      if (f.t === 'nl' || f.t === 'fin' || this.esReservada(f) || (f.t === 'op' && (f.op === ')' || f.op === ';;'))) return r;
    }
  }

  private tuberia(): { ordenes: Nodo[]; negada: boolean } {
    let negada = false;
    const p = this.mirar();
    if (p.t === 'palabra' && p.crudo === '!') {
      this.tomar();
      negada = true;
    }
    const ordenes = [this.orden()];
    for (;;) {
      const f = this.mirar();
      if (f.t !== 'op' || f.op !== '|') return { ordenes, negada };
      this.tomar();
      this.saltarLineas();
      ordenes.push(this.orden());
    }
  }

  private pide(palabra: string): void {
    const f = this.tomar();
    if (f.t !== 'palabra' || f.crudo !== palabra) this.inesperado(f);
  }

  private orden(): Nodo {
    const f = this.mirar();
    const linea = this.linea(f.ini);
    if (f.t === 'op' && f.op === '(') {
      if (this.s[this.i] === '(' && !this.sh) {
        this.vista = null;
        this.i++;
        const dentro = this.hasta(')', '(', f.ini);
        if (this.s[this.i] !== ')') this.futuro('( ( ) )');
        this.i++;
        return this.conRedirecciones({ t: 'cuentas', cuenta: enComillas(dentro), linea, redirecciones: [] });
      }
      this.tomar();
      const hacer = this.lista();
      const c = this.tomar();
      if (c.t !== 'op' || c.op !== ')') this.inesperado(c);
      return this.conRedirecciones({ t: 'subshell', hacer, linea, redirecciones: [] });
    }
    if (f.t !== 'palabra') return f.t === 'redir' ? this.simple(linea) : this.inesperado(f);
    if (RESERVADAS.has(f.crudo)) this.inesperado(f);
    switch (f.crudo) {
      case '[[':
        return this.futuro('[[ ]]');
      case 'select':
      case 'time':
        return this.futuro(f.crudo);
      case '{': {
        this.tomar();
        const hacer = this.lista();
        this.pide('}');
        return this.conRedirecciones({ t: 'grupo', hacer, linea, redirecciones: [] });
      }
      case 'if': {
        this.tomar();
        const ramas: { si: Lista; hacer: Lista }[] = [];
        let sino: Lista | null = null;
        for (;;) {
          const si = this.lista();
          this.pide('then');
          ramas.push({ si, hacer: this.lista() });
          const k = this.tomar();
          if (k.t === 'palabra' && k.crudo === 'elif') continue;
          if (k.t === 'palabra' && k.crudo === 'else') {
            sino = this.lista();
            this.pide('fi');
          } else if (k.t !== 'palabra' || k.crudo !== 'fi') this.inesperado(k);
          return this.conRedirecciones({ t: 'si', ramas, sino, linea, redirecciones: [] });
        }
      }
      case 'while':
      case 'until': {
        this.tomar();
        const si = this.lista();
        return this.conRedirecciones({ t: 'mientras', hasta: f.crudo === 'until', si, hacer: this.cuerpo(), linea, redirecciones: [] });
      }
      case 'for':
        this.tomar();
        return this.para(linea);
      case 'case':
        this.tomar();
        return this.caso(linea);
      case 'function': {
        this.tomar();
        const n = this.tomar();
        if (n.t !== 'palabra') return this.inesperado(n);
        const a = this.mirar();
        if (this.sh) this.inesperado(a.t === 'op' ? a : n);
        if (a.t === 'op' && a.op === '(') this.parentesis();
        return this.funcion(n.crudo, linea);
      }
    }
    return this.simple(linea);
  }

  /** `()` tras el nombre de una función. */
  private parentesis(): void {
    this.tomar();
    const c = this.tomar();
    if (c.t !== 'op' || c.op !== ')') this.inesperado(c);
  }

  private funcion(nombre: string, linea: number): Nodo {
    this.saltarLineas();
    const f = this.mirar();
    if (!(f.t === 'op' && f.op === '(') && !(f.t === 'palabra' && ['{', 'if', 'for', 'while', 'until', 'case'].includes(f.crudo))) this.inesperado(f);
    return { t: 'funcion', nombre, cuerpo: this.orden(), linea, redirecciones: [] };
  }

  private cuerpo(): Lista {
    this.pide('do');
    const hacer = this.lista();
    this.pide('done');
    return hacer;
  }

  private para(linea: number): Nodo {
    const v = this.mirar();
    if (v.t === 'op' && v.op === '(' && this.s[this.i] === '(') {
      if (this.sh) throw new Fallo({ t: 'mala', texto: 'Bad for loop variable', linea });
      this.vista = null;
      this.i++;
      const dentro = this.hasta(')', '(', v.ini);
      if (this.s[this.i] !== ')') this.inesperado(this.mirar());
      this.i++;
      const partes = dentro.split(';');
      if (partes.length !== 3) throw new Fallo({ t: 'mala', texto: partes.length < 3 ? 'error de sintaxis: se esperaba una expresión aritmética' : "error de sintaxis: `;' inesperado", linea });
      if (this.mirar().t === 'op' && (this.mirar() as { op: string }).op === ';') this.tomar();
      this.saltarLineas();
      return this.conRedirecciones({ t: 'contar', partes: partes.map(enComillas) as [Palabra, Palabra, Palabra], hacer: this.cuerpo(), linea, redirecciones: [] });
    }
    this.tomar();
    if (v.t !== 'palabra') return this.inesperado(v);
    if (!IDENTIFICADOR.test(v.crudo)) throw new Fallo({ t: 'mala', texto: `\`${v.crudo}': no es un identificador válido`, linea });
    let palabras: Palabra[] | null = null;
    this.saltarLineas();
    const en = this.mirar();
    if (en.t === 'palabra' && en.crudo === 'in') {
      this.tomar();
      palabras = [];
      for (let f = this.mirar(); f.t === 'palabra'; f = this.mirar()) {
        palabras.push(f.palabra);
        this.tomar();
      }
    }
    const fin = this.mirar();
    if (fin.t === 'op' && fin.op === ';') this.tomar();
    else if (fin.t !== 'nl' && palabras) this.inesperado(fin);
    this.saltarLineas();
    return this.conRedirecciones({ t: 'para', variable: v.crudo, palabras, hacer: this.cuerpo(), linea, redirecciones: [] });
  }

  private caso(linea: number): Nodo {
    const p = this.tomar();
    if (p.t !== 'palabra') return this.inesperado(p);
    this.saltarLineas();
    this.pide('in');
    const ramas: { patrones: Palabra[]; hacer: Lista }[] = [];
    for (;;) {
      this.saltarLineas();
      let f = this.tomar();
      if (f.t === 'palabra' && f.crudo === 'esac') break;
      if (f.t === 'op' && f.op === '(') f = this.tomar();
      const patrones: Palabra[] = [];
      for (;;) {
        if (f.t !== 'palabra') return this.inesperado(f);
        patrones.push(f.palabra);
        const s = this.tomar();
        if (s.t === 'op' && s.op === ')') break;
        if (s.t !== 'op' || s.op !== '|') return this.inesperado(s);
        f = this.tomar();
      }
      this.saltarLineas();
      const n = this.mirar();
      const vacia = (n.t === 'op' && n.op === ';;') || (n.t === 'palabra' && n.crudo === 'esac');
      ramas.push({ patrones, hacer: vacia ? [] : this.lista() });
      this.saltarLineas();
      const c = this.mirar();
      if (c.t === 'op' && c.op === ';;') this.tomar();
      else if (c.t !== 'palabra' || c.crudo !== 'esac') this.inesperado(c);
    }
    return this.conRedirecciones({ t: 'caso', palabra: p.palabra, ramas, linea, redirecciones: [] });
  }

  private conRedirecciones(n: Compuesta): Nodo {
    for (let f = this.mirar(); f.t === 'redir'; f = this.mirar()) n.redirecciones.push(this.redireccion());
    const f = this.mirar();
    if (f.t === 'palabra' && !RESERVADAS.has(f.crudo)) this.inesperado(f);
    return n;
  }

  private redireccion(): Redireccion {
    const f = this.tomar() as Ficha & { t: 'redir' };
    const d = this.tomar();
    if (d.t === 'fin') throw new Fallo({ t: 'sintaxis', cerca: 'newline', linea: this.linea(d.ini) });
    if (d.t !== 'palabra') return this.inesperado(d);
    return { fd: f.fd, modo: f.modo, destino: d.palabra };
  }

  private simple(linea: number): Nodo {
    const n: Simple = { t: 'simple', linea, asignaciones: [], palabras: [], redirecciones: [] };
    for (;;) {
      const f = this.mirar();
      if (f.t === 'redir') n.redirecciones.push(this.redireccion());
      else if (f.t === 'palabra') {
        this.tomar();
        const m = n.palabras.length ? null : /^([A-Za-z_]\w*)(?:\[([^\]]*)\])?(\+?)=/.exec(f.crudo);
        if (!m) {
          n.palabras.push(f.palabra);
          continue;
        }
        const a: Asignacion = { nombre: m[1], anadir: m[3] === '+', valor: [] };
        if (m[2] !== undefined) a.indice = enComillas(m[2]);
        const valor = f.crudo.slice(m[0].length);
        if (valor === '' && this.s[this.i] === '(') {
          const abre = this.tomar();
          if (this.sh) this.inesperado(abre);
          a.lista = [];
          for (;;) {
            const e = this.tomar();
            if (e.t === 'nl') continue;
            if (e.t === 'op' && e.op === ')') break;
            if (e.t !== 'palabra') return this.inesperado(e);
            a.lista.push(e.palabra);
          }
        } else a.valor = new Analizador(valor, this.sh).palabra();
        n.asignaciones.push(a);
      } else if (f.t === 'op' && f.op === '(' && n.palabras.length === 1 && !n.asignaciones.length && !n.redirecciones.length) {
        const nombre = textoDe(n.palabras[0]);
        this.parentesis();
        return this.funcion(nombre, linea);
      } else if (f.t === 'op' && f.op === '(') return this.inesperado(f);
      else return n;
    }
  }

  /** Para leer una sola palabra suelta. */
  static palabraDe(texto: string): Palabra {
    return new Analizador(texto).palabra();
  }
}

const textoDe = (p: Palabra) => p.map((x) => ('texto' in x ? x.texto : '')).join('');

/** El texto de una cuenta se trata como si fuera entre comillas dobles: solo se cambian las expansiones. */
function enComillas(texto: string): Palabra {
  const limpio = texto.replace(/"/g, '');
  return limpio.trim() === '' ? [] : Analizador.palabraDe(`"${limpio}"`);
}

export type Analisis = { t: 'ok'; lista: Lista } | Problema;

/** Analiza todo el texto de una vez (una línea del terminal). */
export function analizar(texto: string): Analisis {
  const a = new Analizador(texto);
  const lista: Lista = [];
  for (;;) {
    const r = a.siguiente();
    if (r.t === 'fin') return { t: 'ok', lista };
    if (r.t !== 'orden') return r;
    lista.push(...r.lista);
  }
}
