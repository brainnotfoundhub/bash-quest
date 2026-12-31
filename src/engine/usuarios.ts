// Quién usa el equipo simulado y qué dueño y permisos tiene cada cosa si el escenario no dice otra cosa.

import type { RutaAbs } from './rutas';

/** El usuario del alumno. */
export const USUARIO = 'neo';
export const EQUIPO = 'nave';
export const CASA = `/home/${USUARIO}`;

/** Quién ejecuta las órdenes. */
export interface Identidad {
  usuario: string;
  uid: number;
  /** Grupo principal. */
  grupo: string;
  /** Todos sus grupos, con el principal. */
  grupos: ReadonlySet<string>;
}

export const ROOT: Identidad = { usuario: 'root', uid: 0, grupo: 'root', grupos: new Set(['root']) };
export const NEO: Identidad = { usuario: USUARIO, uid: 1001, grupo: USUARIO, grupos: new Set([USUARIO, 'sudo']) };

export interface Propiedad {
  /** Permisos, p. ej. 0o644. */
  modo: number;
  dueno: string;
  grupo: string;
}

export function propiedadInicial({ partes }: RutaAbs, esCarpeta: boolean): Propiedad {
  const [a, b] = partes;
  if (a === 'home' && b !== undefined) return { modo: partes.length === 2 ? 0o750 : esCarpeta ? 0o775 : 0o664, dueno: b, grupo: b };
  if (a === 'tmp') return partes.length === 1 ? { modo: 0o1777, dueno: 'root', grupo: 'root' } : { modo: esCarpeta ? 0o775 : 0o664, dueno: USUARIO, grupo: USUARIO };
  if (a === 'root') return { modo: esCarpeta ? 0o700 : 0o600, dueno: 'root', grupo: 'root' };
  if (partes.length === 2 && a === 'etc' && (b === 'shadow' || b === 'gshadow')) return { modo: 0o640, dueno: 'root', grupo: 'shadow' };
  const programa = partes.length > 1 && ['bin', 'sbin'].includes(partes[partes.length - 2]);
  return { modo: esCarpeta || programa ? 0o755 : 0o644, dueno: 'root', grupo: 'root' };
}

/** Lo que crea alguien: con la umask 002 de Ubuntu, o 022 si es root. */
export const propiedadNueva = (q: Identidad, esCarpeta: boolean): Propiedad => {
  const quita = q.uid === 0 ? 0o022 : 0o002;
  return { modo: (esCarpeta ? 0o777 : 0o666) & ~quita, dueno: q.usuario, grupo: q.grupo };
};

/** 4 = leer, 2 = escribir, 1 = ejecutar o entrar. */
export function puede(q: Identidad, p: Propiedad & { tipo: 'fichero' | 'carpeta' }, bit: 1 | 2 | 4): boolean {
  // root lo puede todo, salvo ejecutar un fichero que nadie puede ejecutar.
  if (q.uid === 0) return bit !== 1 || p.tipo === 'carpeta' || (p.modo & 0o111) !== 0;
  const turno = p.dueno === q.usuario ? 6 : q.grupos.has(p.grupo) ? 3 : 0;
  return ((p.modo >> turno) & bit) !== 0;
}

/** `-rw-rw-r--` */
export function textoPermisos(esCarpeta: boolean, modo: number): string {
  let s = esCarpeta ? 'd' : '-';
  for (const [t, especial, letra] of [[6, 0o4000, 's'], [3, 0o2000, 's'], [0, 0o1000, 't']] as const) {
    const b = (modo >> t) & 7;
    const x = modo & especial ? (b & 1 ? letra : letra.toUpperCase()) : b & 1 ? 'x' : '-';
    s += (b & 4 ? 'r' : '-') + (b & 2 ? 'w' : '-') + x;
  }
  return s;
}
