// Lo que hace bash con las palabras antes de ejecutar: `~`, `$variables` y comodines `*`, `?` y `[ ]`.

import { comparar } from './orden';
import type { Palabra } from './parser';
import { type RutaAbs, resolverRuta } from './rutas';
import { CASA, puede } from './usuarios';
import type { Vfs } from './vfs';

export interface Entorno {
  vfs: Vfs;
  cwd: RutaAbs;
  valor(variable: string): string;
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
    const clase = c === '[' ? /^\[([!^]?)(\]?[^\]]*)\]/.exec(patron.slice(i)) : null;
    if (clase) {
      r += `[${clase[1] ? '^' : ''}${clase[2].replace(/[\\\]^]/g, '\\$&')}]`;
      i += clase[0].length - 1;
    } else r += c === '*' ? '.*' : c === '?' ? '.' : escapar(c);
  }
  return r;
}

/** Expande una palabra. Puede dar varias (comodines, variables con espacios) o ninguna. */
export function expandir(p: Palabra, e: Entorno, conComodines = true): string[] {
  const palabras: Pieza[][] = [];
  let actual: Pieza[] | null = null;
  p.forEach((trozo, i) => {
    if ('variable' in trozo) {
      const v = e.valor(trozo.variable);
      if (trozo.citado) return void (actual ??= []).push({ texto: v, citado: true });
      v.split(/\s+/).forEach((x, j) => {
        if (j > 0 && actual) {
          palabras.push(actual);
          actual = null;
        }
        if (x) (actual ??= []).push({ texto: x, citado: false });
      });
      return;
    }
    let { texto } = trozo;
    if (i === 0 && !trozo.citado && /^~(\/|$)/.test(texto) && (p.length === 1 || texto.length > 1)) texto = CASA + texto.slice(1);
    (actual ??= []).push({ texto, citado: trozo.citado });
  });
  if (actual) palabras.push(actual);
  return palabras.flatMap((x) => {
    const literal = x.map((y) => y.texto).join('');
    if (!conComodines || !x.some((y) => !y.citado && /[*?[]/.test(y.texto))) return [literal];
    const hallados = buscar(x, e);
    return hallados.length ? hallados : [literal];
  });
}

function buscar(piezas: Pieza[], e: Entorno): string[] {
  // Se parte por `/`, y cada parte guarda qué iba entre comillas.
  const partes: Pieza[][] = [[]];
  for (const { texto, citado } of piezas)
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
      if (!c.ok || c.valor.tipo !== 'carpeta' || !puede(c.valor, 4)) return [];
      return [...c.valor.hijos.values()]
        .filter((n) => re.test(n.nombre) && (!n.nombre.startsWith('.') || literal.startsWith('.')) && (ultima || n.tipo === 'carpeta'))
        .map((n) => n.nombre)
        .sort(comparar)
        .map((n) => r + n + (ultima ? '' : '/'));
    });
  });
  return rutas;
}
