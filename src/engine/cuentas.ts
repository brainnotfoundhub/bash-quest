// Las cuentas del equipo: /etc/passwd, /etc/group y sus parejas shadow. Los ficheros son la única verdad:
// `useradd` y compañía los cambian, y `id`, `ls -l` o `su` los leen.

import { rutaAbsoluta } from './rutas';
import type { Identidad } from './usuarios';
import type { Vfs } from './vfs';

export interface Usuario {
  nombre: string;
  uid: number;
  gid: number;
  comentario: string;
  casa: string;
  shell: string;
}

export interface Grupo {
  nombre: string;
  gid: number;
  miembros: string[];
}

const leer = (vfs: Vfs, fichero: string): string[][] => {
  const r = vfs.leerFichero(rutaAbsoluta(`/etc/${fichero}`));
  return r.ok ? r.valor.split('\n').filter(Boolean).map((l) => l.split(':')) : [];
};
const guardar = (vfs: Vfs, fichero: string, filas: string[][]) => void vfs.escribirFichero(rutaAbsoluta(`/etc/${fichero}`), filas.map((f) => `${f.join(':')}\n`).join(''));

export function usuarios(vfs: Vfs): Usuario[] {
  return leer(vfs, 'passwd').map(([nombre, , uid, gid, comentario = '', casa = '/', shell = '/bin/sh']) => ({ nombre, uid: +uid, gid: +gid, comentario, casa, shell }));
}
export const usuario = (vfs: Vfs, nombre: string): Usuario | undefined => usuarios(vfs).find((u) => u.nombre === nombre);

export function grupos(vfs: Vfs): Grupo[] {
  return leer(vfs, 'group').map(([nombre, , gid, m = '']) => ({ nombre, gid: +gid, miembros: m.split(',').filter(Boolean) }));
}
export const grupo = (vfs: Vfs, nombre: string): Grupo | undefined => grupos(vfs).find((g) => g.nombre === nombre);

export function guardarUsuario(vfs: Vfs, u: Usuario, clave?: string): void {
  const fila = [u.nombre, 'x', String(u.uid), String(u.gid), u.comentario, u.casa, u.shell];
  const filas = leer(vfs, 'passwd');
  const i = filas.findIndex((f) => f[0] === u.nombre);
  if (i < 0) filas.push(fila);
  else filas[i] = fila;
  guardar(vfs, 'passwd', filas);
  if (clave !== undefined) guardarClave(vfs, u.nombre, clave);
}

export function guardarClave(vfs: Vfs, nombre: string, cifrada: string): void {
  const filas = leer(vfs, 'shadow');
  const dia = String(Math.floor(vfs.reloj.ahora().getTime() / 86_400_000));
  const fila = [nombre, cifrada, dia, '0', '99999', '7', '', '', ''];
  const i = filas.findIndex((f) => f[0] === nombre);
  if (i < 0) filas.push(fila);
  else filas[i] = fila;
  guardar(vfs, 'shadow', filas);
}

export function borrarUsuario(vfs: Vfs, nombre: string): void {
  for (const f of ['passwd', 'shadow']) guardar(vfs, f, leer(vfs, f).filter((x) => x[0] !== nombre));
  for (const g of grupos(vfs)) if (g.miembros.includes(nombre)) guardarGrupo(vfs, { ...g, miembros: g.miembros.filter((m) => m !== nombre) });
}

export function guardarGrupo(vfs: Vfs, g: Grupo): void {
  for (const [fichero, fila] of [
    ['group', [g.nombre, 'x', String(g.gid), g.miembros.join(',')]],
    ['gshadow', [g.nombre, '!', '', g.miembros.join(',')]],
  ] as const) {
    const filas = leer(vfs, fichero);
    const i = filas.findIndex((f) => f[0] === g.nombre);
    if (i < 0) filas.push([...fila]);
    else filas[i] = [...fila];
    guardar(vfs, fichero, filas);
  }
}

export function borrarGrupo(vfs: Vfs, nombre: string): void {
  for (const f of ['group', 'gshadow']) guardar(vfs, f, leer(vfs, f).filter((x) => x[0] !== nombre));
}

/** Primer número libre desde 1000, mayor que los que hay. */
export function numeroLibre(vfs: Vfs, usados: ('uid' | 'gid')[]): number {
  const n = [...(usados.includes('uid') ? usuarios(vfs).map((u) => u.uid) : []), ...(usados.includes('gid') ? grupos(vfs).map((g) => g.gid) : [])].filter((x) => x >= 1000 && x < 60_000);
  return Math.max(999, ...n) + 1;
}

/** Grupos de un usuario: primero el principal y después los demás, por orden de `/etc/group`. */
export function gruposDe(vfs: Vfs, u: Usuario): Grupo[] {
  const todos = grupos(vfs);
  const principal = todos.find((g) => g.gid === u.gid) ?? { nombre: String(u.gid), gid: u.gid, miembros: [] };
  return [principal, ...todos.filter((g) => g.gid !== u.gid && g.miembros.includes(u.nombre)).sort((a, b) => a.gid - b.gid)];
}

export function identidad(vfs: Vfs, nombre: string): Identidad | null {
  const u = usuario(vfs, nombre);
  if (!u) return null;
  const g = gruposDe(vfs, u).map((x) => x.nombre);
  return { usuario: u.nombre, uid: u.uid, grupo: g[0], grupos: new Set(g) };
}

/** Contraseña «cifrada». Es de mentira, pero con el aspecto y el comportamiento de una de verdad. */
export function cifrar(clave: string, sal: string): string {
  const letras = './0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  let h = 2166136261;
  let r = '';
  for (let i = 0; i < 43; i++) {
    for (const c of `${i}${sal}${clave}`) h = Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0;
    r += letras[(h >>> 7) & 63];
  }
  return `$y$j9T$${sal}$${r}`;
}

export function claveCorrecta(vfs: Vfs, nombre: string, clave: string): boolean {
  const c = leer(vfs, 'shadow').find((f) => f[0] === nombre)?.[1] ?? '';
  const sal = /^\$y\$j9T\$([^$]*)\$/.exec(c)?.[1];
  return sal !== undefined && cifrar(clave, sal) === c;
}

/** Pone (o cambia) la contraseña de alguien. */
export function ponerClave(vfs: Vfs, nombre: string, clave: string): void {
  guardarClave(vfs, nombre, cifrar(clave, cifrar(nombre, String(vfs.reloj.ahora().getTime())).slice(-22)));
}
