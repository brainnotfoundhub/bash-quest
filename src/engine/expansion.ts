// Lo que hace bash con las palabras antes de ejecutar: `~`, `$variables`, `$(órdenes)`, cuentas y comodines
// `*`, `?` y `[ ]`.

import { comparar } from './orden';
import type { Palabra } from './parser';
import { type RutaAbs, resolverRuta } from './rutas';
import type { Vfs } from './vfs';

export interface Entorno {
  vfs: Vfs;
  cwd: RutaAbs;
  casa: string;
  valor(variable: string, indice?: string): Promise<string>;
  /** Los elementos de `$@`, `$*` o `${x[@]}`. */
  lista(variable: string): string[];
  sustituir(orden: string): Promise<string>;
  calcular(cuenta: string): string;
}

type Pieza = { texto: string; citado: boolean };

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&');

/** Comodín de bash (o de `find -name`) a expresión regular. */
export function comodin(patron: string, flags = ''): RegExp {
  return new RegExp(`^${traducir(patron)}$`, `s${flags}`);
}

function traducir(patron: string): string {
  let r = '';
  for (let i = 0; i < patron.length; i++) {
    const c = patron[i];
    const clase = c === '[' ? /^\[([!^]?)(\]?(?:\[:\w+:\]|[^\]])*)\]/.exec(patron.slice(i)) : null;
    if (clase) {
      const dentro = clase[2]
        .replace(/[\\\]^]/g, (x, k: number) => (x === ']' && clase[2][k - 1] === ':' ? x : `\\${x}`))
        .replace(/\[:(\w+):\]/g, (_, k: string) => ({ digit: '0-9', alpha: 'a-zA-ZáéíóúüñÁÉÍÓÚÜÑ', alnum: '0-9a-zA-ZáéíóúüñÁÉÍÓÚÜÑ', lower: 'a-záéíóúüñ', upper: 'A-ZÁÉÍÓÚÜÑ', space: '\\s' })[k] ?? '');
      r += `[${clase[1] ? '^' : ''}${dentro}]`;
      i += clase[0].length - 1;
    } else r += c === '*' ? '.*' : c === '?' ? '.' : escapar(c);
  }
  return r;
}

const esLista = (variable: string, indice?: string) => variable === '@' || variable === '*' || indice === '@' || indice === '*';

/** Las palabras que salen de una, cada una en piezas. Con `partir`, los espacios de una variable sin comillas separan. */
async function piezas(p: Palabra, e: Entorno, partir: boolean): Promise<Pieza[][]> {
  const palabras: Pieza[][] = [];
  let actual: Pieza[] | null = null;
  const cerrar = () => {
    if (actual) palabras.push(actual);
    actual = null;
  };
  /** Texto que viene de una expansión sin comillas. */
  const suelto = (v: string) => {
    if (!partir) return void (actual ??= []).push({ texto: v, citado: false });
    v.split(/[ \t\n]+/).forEach((x, j) => {
      if (j > 0) cerrar();
      if (x) (actual ??= []).push({ texto: x, citado: false });
    });
  };
  for (const [i, trozo] of p.entries()) {
    if ('texto' in trozo) {
      let { texto } = trozo;
      if (i === 0 && !trozo.citado && /^~(\/|$)/.test(texto) && (p.length === 1 || texto.length > 1)) texto = e.casa + texto.slice(1);
      (actual ??= []).push({ texto, citado: trozo.citado });
      continue;
    }
    if ('variable' in trozo && esLista(trozo.variable, trozo.indice)) {
      const l = e.lista(trozo.variable);
      if (trozo.largo) (actual ??= []).push({ texto: String(l.length), citado: true });
      else if (!trozo.citado) suelto(l.join(' '));
      else if (trozo.variable === '*' || trozo.indice === '*' || !partir) (actual ??= []).push({ texto: l.join(' '), citado: true });
      else {
        // "$@": cada elemento es una palabra. Sin elementos, `"$@"` no deja ninguna.
        const unido = actual as Pieza[] | null;
        if (!l.length && p.length <= 2 && unido?.every((x) => x.texto === '')) actual = null;
        l.forEach((x, j) => {
          if (j > 0) cerrar();
          (actual ??= []).push({ texto: x, citado: true });
        });
      }
      continue;
    }
    let v: string;
    if ('variable' in trozo) {
      v = await e.valor(trozo.variable, trozo.indice);
      if (trozo.largo) v = String([...v].length);
    } else if ('sustituir' in trozo) v = (await e.sustituir(trozo.sustituir)).replace(/\n+$/, '');
    else v = e.calcular(await expandirUna(trozo.cuenta, e));
    if (trozo.citado) (actual ??= []).push({ texto: v, citado: true });
    else suelto(v);
  }
  cerrar();
  return palabras;
}

/** Expande una palabra. Puede dar varias (comodines, variables con espacios) o ninguna. */
export async function expandir(p: Palabra, e: Entorno): Promise<string[]> {
  return (await piezas(p, e, true)).flatMap((x) => {
    const literal = x.map((y) => y.texto).join('');
    if (!x.some((y) => !y.citado && /[*?[]/.test(y.texto))) return [literal];
    const hallados = buscar(x, e);
    return hallados.length ? hallados : [literal];
  });
}

/** Sin separar por espacios ni comodines: el valor de `x=…`, la palabra de `case` o una cuenta. */
export async function expandirUna(p: Palabra, e: Entorno): Promise<string> {
  return (await piezas(p, e, false)).flat().map((x) => x.texto).join('');
}

/** Patrón de `case`. */
export async function expandirPatron(p: Palabra, e: Entorno): Promise<RegExp> {
  const x = (await piezas(p, e, false)).flat();
  // Los corchetes pueden llevar una parte entre comillas: se traduce todo junto.
  return comodin(x.map((y) => (y.citado ? y.texto.replace(/[*?[\]]/g, (c) => (c === ']' ? c : `[${c}]`)) : y.texto)).join(''));
}

function buscar(partesDe: Pieza[], e: Entorno): string[] {
  // Se parte por `/`, y cada parte guarda qué iba entre comillas.
  const partes: Pieza[][] = [[]];
  for (const { texto, citado } of partesDe)
    texto.split('/').forEach((t, i) => {
      if (i > 0) partes.push([]);
      if (t) partes[partes.length - 1].push({ texto: t, citado });
    });
  let rutas = [''];
  partes.forEach((parte, i) => {
    const ultima = i === partes.length - 1;
    const literal = parte.map((x) => x.texto).join('');
    if (!parte.some((x) => !x.citado && /[*?[]/.test(x.texto))) {
      rutas = rutas.map((r) => r + literal + (ultima ? '' : '/')).filter((r) => r === '' || r === '/' || e.vfs.mirar(resolverRuta(r, e.cwd)).ok);
      return;
    }
    const re = new RegExp(`^${parte.map((x) => (x.citado ? escapar(x.texto) : traducir(x.texto))).join('')}$`, 's');
    rutas = rutas.flatMap((r) => {
      const c = e.vfs.mirar(resolverRuta(r || '.', e.cwd));
      if (!c.ok || c.valor.tipo !== 'carpeta' || !e.vfs.puede(c.valor, 4)) return [];
      return [...c.valor.hijos.values()]
        .filter((n) => re.test(n.nombre) && (!n.nombre.startsWith('.') || literal.startsWith('.')) && (ultima || n.tipo === 'carpeta'))
        .map((n) => n.nombre)
        .sort(comparar)
        .map((n) => r + n + (ultima ? '' : '/'));
    });
  });
  return rutas;
}
