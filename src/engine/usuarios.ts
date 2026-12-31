// Quién usa el equipo simulado y qué dueño y permisos tiene cada cosa si el escenario no dice otra cosa.

import type { RutaAbs } from './rutas';

export const USUARIO = 'neo';
export const EQUIPO = 'nave';
export const CASA = `/home/${USUARIO}`;
/** Grupos de `neo`. */
const GRUPOS = new Set([USUARIO, 'sudo', 'users']);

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

/** Lo que crea `neo` (con la umask 002 de Ubuntu). */
export const propiedadNueva = (esCarpeta: boolean): Propiedad => ({ modo: esCarpeta ? 0o775 : 0o664, dueno: USUARIO, grupo: USUARIO });

/** 4 = leer, 2 = escribir, 1 = ejecutar o entrar. */
export function puede(p: Propiedad, bit: 1 | 2 | 4): boolean {
  const turno = p.dueno === USUARIO ? 6 : GRUPOS.has(p.grupo) ? 3 : 0;
  return ((p.modo >> turno) & bit) !== 0;
}

/** `-rw-rw-r--` */
export function textoPermisos(esCarpeta: boolean, modo: number): string {
  let s = esCarpeta ? 'd' : '-';
  for (const t of [6, 3, 0]) {
    const b = (modo >> t) & 7;
    s += (b & 4 ? 'r' : '-') + (b & 2 ? 'w' : '-') + (b & 1 ? 'x' : '-');
  }
  return modo & 0o1000 ? s.slice(0, 9) + (modo & 1 ? 't' : 'T') : s;
}
