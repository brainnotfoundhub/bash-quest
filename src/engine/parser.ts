// Analizador de una línea de bash: palabras, comillas, `;`, `|`, `&&`, `||` y redirecciones.

/** Trozo de una palabra. `citado`: iba entre comillas o tras `\`, así que no se expande como comodín. */
export type Trozo = { texto: string; citado: boolean } | { variable: string; citado: boolean };
export type Palabra = Trozo[];

export interface Redireccion {
  fd: 0 | 1 | 2;
  modo: 'leer' | 'escribir' | 'anadir';
  destino: Palabra;
}

export interface Simple {
  palabras: Palabra[];
  redirecciones: Redireccion[];
}

/** `antes`: qué une esta tubería con la anterior. */
export interface Tuberia {
  antes: ';' | '&&' | '||';
  ordenes: Simple[];
}

export type Analisis =
  | { t: 'ok'; tuberias: Tuberia[] }
  /** Falta algo: bash pide otra línea con `> `. `union`: cómo se pega a la siguiente. */
  | { t: 'incompleta'; union: '\n' | '' | ' ' }
  | { t: 'sintaxis'; cerca: string }
  /** Existe en bash, pero no en este simulador. */
  | { t: 'futuro'; que: string };

type Ficha = { op: string } | { palabra: Palabra } | { redir: { fd: 0 | 1 | 2; modo: Redireccion['modo'] }; texto: string };

const OPERADORES = ['&&', '||', ';;', ';', '|', '&'];

function fichas(s: string): Ficha[] | Exclude<Analisis, { t: 'ok' }> {
  const lista: Ficha[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ' || c === '\t') {
      i++;
      continue;
    }
    if (c === '\n') {
      lista.push({ op: ';' });
      i++;
      continue;
    }
    if (c === '#') {
      while (i < s.length && s[i] !== '\n') i++;
      continue;
    }
    const redir = /^([012]?)(>>|>&|<<|>|<)/.exec(s.slice(i));
    if (redir) {
      const [todo, n, signo] = redir;
      if (signo === '>&' || signo === '<<') return { t: 'futuro', que: todo };
      lista.push({ redir: { fd: (n ? Number(n) : signo === '<' ? 0 : 1) as 0 | 1 | 2, modo: signo === '<' ? 'leer' : signo === '>>' ? 'anadir' : 'escribir' }, texto: signo });
      i += todo.length;
      continue;
    }
    const op = OPERADORES.find((o) => s.startsWith(o, i));
    if (op) {
      lista.push({ op });
      i += op.length;
      continue;
    }
    if (c === '(' || c === ')') return c === '(' ? { t: 'futuro', que: '( )' } : { t: 'sintaxis', cerca: ')' };
    const p = palabra(s, i);
    if ('t' in p) return p;
    lista.push({ palabra: p.trozos });
    i = p.fin;
  }
  return lista;
}

function palabra(s: string, inicio: number): { trozos: Palabra; fin: number } | Exclude<Analisis, { t: 'ok' }> {
  const trozos: Palabra = [];
  let i = inicio;
  const anadir = (texto: string, citado: boolean) => {
    const u = trozos[trozos.length - 1];
    if (u && 'texto' in u && u.citado === citado) u.texto += texto;
    else trozos.push({ texto, citado });
  };
  /** Lee `$x` o `${x}` en la posición `i`. Devuelve un problema o `null`. */
  const variable = (citado: boolean): Exclude<Analisis, { t: 'ok' }> | null => {
    if (s[i + 1] === '(' || s[i + 1] === '[') return { t: 'futuro', que: `$${s[i + 1]}` };
    const m = /^\$(?:\{(\w+|[?#@*$_])\}|([A-Za-z_]\w*|[?#@*$0-9]))/.exec(s.slice(i));
    if (!m) {
      anadir('$', citado);
      i++;
    } else {
      trozos.push({ variable: m[1] ?? m[2], citado });
      i += m[0].length;
    }
    return null;
  };
  while (i < s.length && !/[\s;|&<>()]/.test(s[i])) {
    const c = s[i];
    if (c === '\\') {
      if (i + 1 >= s.length) return { t: 'incompleta', union: '' };
      if (s[i + 1] !== '\n') anadir(s[i + 1], true);
      i += 2;
    } else if (c === "'") {
      const f = s.indexOf("'", i + 1);
      if (f < 0) return { t: 'incompleta', union: '\n' };
      anadir(s.slice(i + 1, f), true);
      i = f + 1;
    } else if (c === '"') {
      anadir('', true);
      i++;
      for (;;) {
        if (i >= s.length) return { t: 'incompleta', union: '\n' };
        const d = s[i];
        if (d === '"') break;
        if (d === '\\' && i + 1 < s.length && '"\\$`\n'.includes(s[i + 1])) {
          if (s[i + 1] !== '\n') anadir(s[i + 1], true);
          i += 2;
        } else if (d === '$') {
          const mal = variable(true);
          if (mal) return mal;
        } else if (d === '`') return { t: 'futuro', que: '`' };
        else {
          anadir(d, true);
          i++;
        }
      }
      i++;
    } else if (c === '$') {
      const mal = variable(false);
      if (mal) return mal;
    } else if (c === '`') return { t: 'futuro', que: '`' };
    else {
      anadir(c, false);
      i++;
    }
  }
  return { trozos, fin: i };
}

export function analizar(linea: string): Analisis {
  const f = fichas(linea);
  if ('t' in f) return f;
  const tuberias: Tuberia[] = [];
  let antes: Tuberia['antes'] = ';';
  let actual: Simple[] = [];
  let orden: Simple = { palabras: [], redirecciones: [] };
  const vacia = () => orden.palabras.length === 0 && orden.redirecciones.length === 0;
  for (let i = 0; i < f.length; i++) {
    const x = f[i];
    if ('palabra' in x) orden.palabras.push(x.palabra);
    else if ('redir' in x) {
      const sig = f[++i];
      if (!sig || !('palabra' in sig)) return { t: 'sintaxis', cerca: !sig ? 'newline' : 'op' in sig ? sig.op : sig.texto };
      orden.redirecciones.push({ ...x.redir, destino: sig.palabra });
    } else {
      if (vacia()) return { t: 'sintaxis', cerca: x.op };
      actual.push(orden);
      orden = { palabras: [], redirecciones: [] };
      if (x.op === '|') {
        if (i === f.length - 1) return { t: 'incompleta', union: ' ' };
        continue;
      }
      if (x.op === '&') return { t: 'futuro', que: '&' };
      if (x.op === ';;') return { t: 'sintaxis', cerca: ';;' };
      tuberias.push({ antes, ordenes: actual });
      actual = [];
      antes = x.op as Tuberia['antes'];
      if (antes !== ';' && i === f.length - 1) return { t: 'incompleta', union: ' ' };
    }
  }
  if (!vacia()) actual.push(orden);
  if (actual.length) tuberias.push({ antes, ordenes: actual });
  return { t: 'ok', tuberias };
}
