// chmod, chown y chgrp.

import { grupo, grupos, usuario, usuarios } from '../cuentas';
import type { Nodo } from '../vfs';
import { type Comando, type Ctx, MENSAJE, mirar, prueba, unir } from './comun';

/** Aplica un modo (`u+x`, `go-rw`, `764`). `null` si no se entiende. */
export function nuevoModo(texto: string, modo: number, esCarpeta: boolean, quita: number): number | null {
  if (/^[0-7]{1,4}$/.test(texto)) return Number.parseInt(texto, 8);
  let m = modo;
  for (const parte of texto.split(',')) {
    const x = /^([ugoa]*)((?:[-+=](?:[rwxXst]*|[ugo]))+)$/.exec(parte);
    if (!x) return null;
    const quienes = x[1].includes('a') ? 'ugo' : x[1] || 'ugo';
    for (const [, signo, que] of x[2].matchAll(/([-+=])([rwxXst]*|[ugo])/g)) {
      let bits = 0;
      for (const q of quienes) {
        const t = q === 'u' ? 6 : q === 'g' ? 3 : 0;
        let b = 0;
        if (/^[ugo]$/.test(que)) b = (m >> (que === 'u' ? 6 : que === 'g' ? 3 : 0)) & 7;
        else {
          if (que.includes('r')) b |= 4;
          if (que.includes('w')) b |= 2;
          if (que.includes('x') || (que.includes('X') && (esCarpeta || m & 0o111))) b |= 1;
          if (que.includes('s') && q !== 'o') bits |= q === 'u' ? 0o4000 : 0o2000;
        }
        bits |= b << t;
        if (signo === '=') m &= ~(7 << t);
      }
      if (que.includes('t') && /o|^$/.test(x[1] === '' ? '' : quienes)) bits |= 0o1000;
      // Sin decir para quién, se respeta la umask.
      if (x[1] === '') bits &= ~quita;
      m = signo === '-' ? m & ~bits : m | bits;
    }
  }
  return m;
}

const falta = (c: Ctx, tras?: string) => {
  c.error('FALTA_ARGUMENTO', `${c.nombre}: falta un operando${tras === undefined ? '' : ` después de «${tras}»`}\n${prueba(c)}`);
  return 1;
};

/** Hace algo con cada fichero y, con `-R`, con todo lo que tiene dentro. */
function recorrer(c: Ctx, ficheros: string[], recursivo: boolean, hacer: (n: Nodo, ruta: string) => boolean): number {
  let codigo = 0;
  const bajar = (n: Nodo, ruta: string) => {
    if (!hacer(n, ruta)) codigo = 1;
    if (recursivo && n.tipo === 'carpeta') {
      if (!c.vfs.puede(n, 4)) {
        c.error('DENEGADO', `${c.nombre}: no se puede leer el directorio '${ruta}': ${MENSAJE.DENEGADO}`);
        codigo = 1;
      } else for (const h of n.hijos.values()) bajar(h, unir(ruta, h.nombre));
    }
  };
  for (const f of ficheros) {
    const n = mirar(c, f);
    if (n.ok) bajar(n.valor, f);
    else {
      c.error(n.error, `${c.nombre}: no se puede acceder a '${f}': ${MENSAJE[n.error]}`);
      codigo = 1;
    }
  }
  return codigo;
}

/** Separa `-R` del resto. `null` si hay otra opción. */
function conR(c: Ctx, esArgumento: (a: string) => boolean): { recursivo: boolean; resto: string[] } | null {
  const resto: string[] = [];
  let recursivo = false;
  for (const a of c.args) {
    if (a === '-R' || a === '--recursive') recursivo = true;
    else if (a === '--') continue;
    else if (a.startsWith('-') && a.length > 1 && !esArgumento(a)) {
      if (/^-[cfvhHLP]+$/.test(a) || a.startsWith('--')) c.aula('FUERA_DE_AULA', `La opción ${a} de «${c.nombre}» no está en este simulador.`);
      else c.error('OPCION_INCORRECTA', `${c.nombre}: opción incorrecta -- «${a[1]}»\n${prueba(c)}`);
      return null;
    } else resto.push(a);
  }
  return { recursivo, resto };
}

const NO = 'Operación no permitida';

export const chmod: Comando = (c) => {
  const o = conR(c, (a) => /^-[rwxXst]+$/.test(a));
  if (!o) return 1;
  const [modo, ...ficheros] = o.resto;
  if (modo === undefined) return falta(c);
  if (!ficheros.length) return falta(c, modo);
  const { quien } = c.vfs;
  const quita = quien.uid ? 0o002 : 0o022;
  if (nuevoModo(modo, 0, false, quita) === null) {
    c.error('VALOR_INCORRECTO', `chmod: modo inválido: «${modo}»\n${prueba(c)}`);
    return 1;
  }
  return recorrer(c, ficheros, o.recursivo, (n, ruta) => {
    if (quien.uid !== 0 && n.dueno !== quien.usuario) {
      c.error('HACE_FALTA_ROOT', `chmod: cambiando los permisos de '${ruta}': ${NO}`);
      return false;
    }
    n.modo = nuevoModo(modo, n.modo, n.tipo === 'carpeta', quita)!;
    return true;
  });
};

/** `chown` y `chgrp`. */
const cambiar =
  (soloGrupo: boolean): Comando =>
  (c) => {
    const o = conR(c, () => false);
    if (!o) return 1;
    const [quien, ...ficheros] = o.resto;
    if (quien === undefined) return falta(c);
    if (!ficheros.length) return falta(c, quien);
    const m = soloGrupo ? ['', quien] : quien.split(':');
    const u = m[0] ? (usuario(c.vfs, m[0]) ?? usuarios(c.vfs).find((x) => String(x.uid) === m[0])) : undefined;
    if (m[0] && !u) {
      c.error('NO_EXISTE_USUARIO', `chown: usuario inválido: «${quien}»`);
      return 1;
    }
    const nombreGrupo = m[1] === '' && u ? grupos(c.vfs).find((g) => g.gid === u.gid)?.nombre : m[1];
    const g = nombreGrupo ? (grupo(c.vfs, nombreGrupo) ?? grupos(c.vfs).find((x) => String(x.gid) === nombreGrupo)) : undefined;
    if (nombreGrupo && !g) {
      c.error('NO_EXISTE_GRUPO', `${c.nombre}: grupo inválido: «${quien}»`);
      return 1;
    }
    const yo = c.vfs.quien;
    return recorrer(c, ficheros, o.recursivo, (n, ruta) => {
      // Sin ser root, el dueño solo puede cambiar el grupo, y a uno de los suyos.
      const vale = yo.uid === 0 || (n.dueno === yo.usuario && (!u || u.nombre === yo.usuario) && (!g || yo.grupos.has(g.nombre)));
      if (!vale) {
        c.error('HACE_FALTA_ROOT', `${c.nombre}: cambiando el ${soloGrupo ? 'grupo' : 'propietario'} de '${ruta}': ${NO}`);
        return false;
      }
      if (u) n.dueno = u.nombre;
      if (g) n.grupo = g.nombre;
      if (n.tipo === 'fichero') n.modo &= ~0o6000;
      return true;
    });
  };

export const chown = cambiar(false);
export const chgrp = cambiar(true);
