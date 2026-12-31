// Usuarios y grupos: crear, cambiar y borrar.

import {
  type Usuario, borrarGrupo, borrarUsuario, claveCorrecta, grupo, grupos, gruposDe, guardarGrupo, guardarUsuario, numeroLibre, ponerClave, usuario, usuarios,
} from '../cuentas';
import { rutaAbsoluta, rutaPadre } from '../rutas';
import type { Nodo } from '../vfs';
import { type Comando, type Ctx, opciones, prueba } from './comun';
import { pedirClave } from './internas';
import { ayudaComoError } from './sistema';

const NOMBRE_SERIO = /^[a-z][a-z0-9_-]*\$?$/;

/** Solo root puede tocar las cuentas. */
function sinPermiso(c: Ctx, fichero: string): boolean {
  if (c.vfs.quien.uid === 0) return false;
  c.error('HACE_FALTA_ROOT', `${c.nombre}: Permission denied.\n${c.nombre}: no se pudo bloquear /etc/${fichero}, inténtelo de nuevo.`);
  return true;
}

export const id: Comando = (c) => {
  const o = opciones(c, { cortas: 'ugnG', largas: { user: 'u', group: 'g', groups: 'G', name: 'n' }, otras: 'rZaz', otrasLargas: ['real', 'zero', 'context'] });
  if (!o) return 1;
  let codigo = 0;
  for (const nombre of o.resto.length ? o.resto : [c.vfs.quien.usuario]) {
    const u = usuario(c.vfs, nombre);
    if (!u) {
      c.error('NO_EXISTE_USUARIO', `id: «${nombre}»: no existe ese usuario`);
      codigo = 1;
      continue;
    }
    // Los grupos de una sesión se leen al entrar: si te añaden a uno, no se nota hasta la siguiente.
    const propios = !o.resto.length ? c.vfs.quien.grupos : null;
    const g = gruposDe(c.vfs, u).filter((x) => !propios || propios.has(x.nombre));
    const { op } = o;
    if (op.has('u')) c.escribir(`${op.has('n') ? u.nombre : u.uid}\n`);
    else if (op.has('g')) c.escribir(`${op.has('n') ? g[0]?.nombre : u.gid}\n`);
    else if (op.has('G')) c.escribir(`${g.map((x) => (op.has('n') ? x.nombre : x.gid)).join(' ')}\n`);
    else c.escribir(`uid=${u.uid}(${u.nombre}) gid=${u.gid}(${g[0]?.nombre ?? u.gid}) grupos=${g.map((x) => `${x.gid}(${x.nombre})`).join(',')}\n`);
  }
  return codigo;
};

interface Opciones {
  valores: Map<string, string>;
  resto: string[];
}

/** Opciones con valor (`-d /home/x`). `null` si hay algo mal, con el error ya escrito. */
function conValores(c: Ctx, con: Record<string, string>, sin: string, otras: string): Opciones | null {
  const valores = new Map<string, string>();
  const resto: string[] = [];
  const cola = [...c.args];
  while (cola.length) {
    const a = cola.shift()!;
    if (!a.startsWith('-') || a === '-') {
      resto.push(a);
      continue;
    }
    if (a.startsWith('--')) {
      const [nombre, valor] = a.slice(2).split(/=(.*)/s);
      const corta = Object.keys(con).find((k) => con[k].split(' ').some((l) => l !== '' && (l === nombre || (nombre.length > 2 && l.startsWith(nombre)))));
      if (!corta) {
        c.error('OPCION_INCORRECTA', `${c.nombre}: unrecognized option '${a}'`);
        return null;
      }
      if (sin.includes(corta)) valores.set(corta, '');
      else {
        const v = valor ?? cola.shift();
        if (v === undefined) return faltaValor(c, `--${nombre}`);
        valores.set(corta, v);
      }
      continue;
    }
    for (let i = 1; i < a.length; i++) {
      const o = a[i];
      if (sin.includes(o)) valores.set(o, '');
      else if (Object.hasOwn(con, o)) {
        const v = i + 1 < a.length ? a.slice(i + 1) : cola.shift();
        if (v === undefined) return faltaValor(c, o);
        valores.set(o, v);
        break;
      } else {
        if (otras.includes(o)) c.aula('FUERA_DE_AULA', `La opción -${o} de «${c.nombre}» existe en Linux, pero no está en este simulador.`);
        else c.error('OPCION_INCORRECTA', `${c.nombre}: opción incorrecta -- «${o}»`);
        return null;
      }
    }
  }
  return { valores, resto };
}
function faltaValor(c: Ctx, o: string): null {
  c.error('FALTA_ARGUMENTO', `${c.nombre}: la opción requiere un argumento -- «${o.replace(/^--/, '')}»`);
  return null;
}

/** Crea la carpeta personal con lo que hay en /etc/skel. */
function crearCasa(c: Ctx, u: Usuario, grupoPropio: string): void {
  const ruta = rutaAbsoluta(u.casa);
  c.vfs.crearCarpeta(ruta);
  const casa = c.vfs.buscar(ruta);
  if (casa?.tipo !== 'carpeta') return;
  const poner = (n: Nodo) => {
    n.dueno = u.nombre;
    n.grupo = grupoPropio;
  };
  poner(casa);
  casa.modo = 0o750;
  for (const [nombre, contenido] of [
    ['.bash_logout', '# ~/.bash_logout\n'],
    ['.bashrc', '# ~/.bashrc: lo ejecuta bash al abrir un terminal.\n'],
    ['.profile', '# ~/.profile: se ejecuta al iniciar sesión.\n'],
  ]) {
    c.vfs.escribirFichero({ partes: [...ruta.partes, nombre] }, contenido);
    const f = casa.hijos.get(nombre)!;
    f.modo = 0o644;
    poner(f);
  }
}

/** Grupos separados por comas, o `null` si alguno no existe. */
function listaGrupos(c: Ctx, texto: string): string[] | null {
  const l = texto.split(',').filter(Boolean);
  let bien = true;
  const r = l.map((x) => {
    const g = grupo(c.vfs, x) ?? grupos(c.vfs).find((y) => String(y.gid) === x);
    if (g) return g.nombre;
    c.error('NO_EXISTE_GRUPO', `${c.nombre}: el grupo «${x}» no existe`);
    bien = false;
    return '';
  });
  return bien ? r : null;
}

const meterEn = (c: Ctx, nombre: string, lista: string[]) => {
  for (const g of lista) {
    const x = grupo(c.vfs, g)!;
    if (!x.miembros.includes(nombre)) guardarGrupo(c.vfs, { ...x, miembros: [...x.miembros, nombre] });
  }
};

export const useradd: Comando = async (c) => {
  const o = conValores(c, { d: 'home-dir', s: 'shell', g: 'gid', G: 'groups', c: 'comment', u: 'uid', p: 'password', m: 'create-home', M: 'no-create-home', N: 'no-user-group', U: 'user-group', r: 'system' }, 'mMNUr', 'bDefkKloRZP');
  if (!o || o.resto.length !== 1) {
    await ayudaComoError(c);
    return 2;
  }
  const [nombre] = o.resto;
  const v = o.valores;
  const varios = v.has('G') ? listaGrupos(c, v.get('G')!) : [];
  if (!varios) return 6;
  if (!/^[A-Za-z_][\w.-]*\$?$/.test(nombre)) {
    c.error('VALOR_INCORRECTO', `useradd: nombre de usuario no válido «${nombre}»: use --badname para omitirlo`);
    return 3;
  }
  const shell = v.get('s');
  if (shell && !c.vfs.buscar(c.resolver(shell)) && !/^\/(usr\/)?bin\/(sh|bash|false)$|nologin$/.test(shell)) c.error('NO_EXISTE', `useradd: Warning: missing or non-executable shell '${shell}'`);
  if (sinPermiso(c, 'passwd')) return 1;
  if (usuario(c.vfs, nombre)) {
    c.error('USUARIO_REPETIDO', `useradd: el usuario «${nombre}» ya existe`);
    return 9;
  }
  const principal = v.has('g') ? listaGrupos(c, v.get('g')!) : null;
  if (v.has('g') && !principal) return 6;
  if (!principal && grupo(c.vfs, nombre)) {
    c.error('USUARIO_REPETIDO', `useradd: el grupo ${nombre} existe, si quiere añadir este usuario a ese grupo use -g.`);
    return 9;
  }
  const uid = v.has('u') ? Number(v.get('u')) : numeroLibre(c.vfs, ['uid']);
  if (usuarios(c.vfs).some((u) => u.uid === uid)) {
    c.error('USUARIO_REPETIDO', `useradd: el UID ${uid} no es único`);
    return 4;
  }
  let gid: number;
  if (principal) gid = grupo(c.vfs, principal[0])!.gid;
  else {
    gid = grupos(c.vfs).some((g) => g.gid === uid) ? numeroLibre(c.vfs, ['gid']) : uid;
    guardarGrupo(c.vfs, { nombre, gid, miembros: [] });
  }
  const u: Usuario = { nombre, uid, gid, comentario: v.get('c') ?? '', casa: v.get('d') ?? `/home/${nombre}`, shell: shell ?? '/bin/sh' };
  guardarUsuario(c.vfs, u, v.get('p') ?? '!');
  meterEn(c, nombre, varios);
  if (v.has('m')) {
    if (c.vfs.buscar(rutaAbsoluta(u.casa))) c.error('YA_EXISTE', 'useradd: aviso: el directorio personal ya existe.\nuseradd: No se copia ningún fichero del directorio «skel» en él.');
    else crearCasa(c, u, principal?.[0] ?? nombre);
  }
  return 0;
};

const info = (c: Ctx, t: string) => c.escribir(`info: ${t}\n`);

/** Pide la contraseña nueva dos veces. */
async function claveNueva(c: Ctx, nombre: string): Promise<boolean> {
  const a = await pedirClave(c, 'Nueva contraseña: ');
  if (a === null) return false;
  const b = await pedirClave(c, 'Vuelva a escribir la nueva contraseña: ');
  if (b === null) return false;
  const mal = a === '' ? 'No se ha proporcionado ninguna contraseña.' : a !== b ? 'Las contraseñas no coinciden.' : null;
  if (mal) {
    c.error('CLAVE_INCORRECTA', `${mal}\npasswd: Error de manipulación del testigo de autenticación\npasswd: no se ha cambiado la contraseña`);
    return false;
  }
  ponerClave(c.vfs, nombre, a);
  c.preguntar('passwd: contraseña actualizada correctamente\n');
  return true;
}

export const passwd: Comando = async (c) => {
  const o = opciones(c, { otras: 'adeSikluqnrRswx', otrasLargas: ['delete', 'expire', 'lock', 'unlock', 'status'] });
  if (!o) return 1;
  const yo = c.vfs.quien;
  const nombre = o.resto[0] ?? yo.usuario;
  if (!usuario(c.vfs, nombre)) {
    c.error('NO_EXISTE_USUARIO', `passwd: el usuario «${nombre}» no existe`);
    return 1;
  }
  if (yo.uid !== 0 && nombre !== yo.usuario) {
    c.error('HACE_FALTA_ROOT', `passwd: no debe ver o cambiar la información de la contraseña para ${nombre}.`);
    return 1;
  }
  if (yo.uid !== 0) {
    c.escribir(`Cambiando la contraseña de ${nombre}.\n`);
    const vieja = await pedirClave(c, 'Contraseña actual: ');
    if (vieja === null) return 10;
    if (!claveCorrecta(c.vfs, nombre, vieja)) {
      c.error('CLAVE_INCORRECTA', 'passwd: Error de manipulación del testigo de autenticación\npasswd: no se ha cambiado la contraseña');
      return 10;
    }
  }
  return (await claveNueva(c, nombre)) ? 0 : 10;
};

const soloRoot = (c: Ctx, que: string) => {
  if (c.vfs.quien.uid === 0) return false;
  c.error('HACE_FALTA_ROOT', `fatal: Sólo root puede ${que}.`);
  return true;
};

export const adduser: Comando = async (c) => {
  if (soloRoot(c, 'añadir un usuario o un grupo al sistema')) return 54;
  const args = c.args.filter((a) => !a.startsWith('--'));
  const raro = c.args.find((a) => a.startsWith('-'));
  if (raro) {
    c.aula('FUERA_DE_AULA', `La opción ${raro} de «adduser» no está en este simulador.`);
    return 1;
  }
  const [nombre, aGrupo] = args;
  if (nombre === undefined) {
    c.error('FALTA_ARGUMENTO', 'fatal: Se permiten uno o dos nombres.');
    return 1;
  }
  if (aGrupo !== undefined) {
    if (!usuario(c.vfs, nombre)) {
      c.error('NO_EXISTE_USUARIO', `fatal: El usuario \`${nombre}' no existe.`);
      return 1;
    }
    const g = grupo(c.vfs, aGrupo);
    if (!g) {
      c.error('NO_EXISTE_GRUPO', `fatal: El grupo \`${aGrupo}' no existe.`);
      return 1;
    }
    if (g.miembros.includes(nombre)) {
      info(c, `El usuario \`${nombre}' ya es un miembro de \`${aGrupo}'.`);
      return 0;
    }
    info(c, `Añadiendo al usuario \`${nombre}' al grupo \`${aGrupo}' ...`);
    meterEn(c, nombre, [aGrupo]);
    return 0;
  }
  if (!NOMBRE_SERIO.test(nombre)) {
    c.error('VALOR_INCORRECTO', `err: Please enter a username matching the regular expression
            configured via the NAME_REGEX configuration variable.  Use the
            \`--allow-bad-names' option to relax this check or reconfigure
            NAME_REGEX in configuration.`);
    return 31;
  }
  if (usuario(c.vfs, nombre)) {
    c.error('USUARIO_REPETIDO', `fatal: El usuario \`${nombre}' ya existe.`);
    return 11;
  }
  if (grupo(c.vfs, nombre)) {
    c.error('USUARIO_REPETIDO', `fatal: El grupo \`${nombre}' ya existe.`);
    return 13;
  }
  const n = numeroLibre(c.vfs, ['uid', 'gid']);
  info(c, `Añadiendo el usuario \`${nombre}' ...`);
  info(c, 'Selecting UID/GID from range 1000 to 59999 ...');
  info(c, `Añadiendo el nuevo grupo \`${nombre}' (${n}) ...`);
  guardarGrupo(c.vfs, { nombre, gid: n, miembros: [] });
  info(c, `Adding new user \`${nombre}' (${n}) with group \`${nombre} (${n})' ...`);
  const u: Usuario = { nombre, uid: n, gid: n, comentario: ',,,', casa: `/home/${nombre}`, shell: '/bin/bash' };
  guardarUsuario(c.vfs, u, '!');
  if (c.vfs.buscar(rutaAbsoluta(u.casa))) c.error('YA_EXISTE', `warn: El directorio personal \`${u.casa}' ya existe.  No se copiará de \`/etc/skel'.`);
  else {
    info(c, `Creando el directorio personal \`${u.casa}' ...`);
    info(c, "Copiando los ficheros desde `/etc/skel' ...");
    crearCasa(c, u, nombre);
  }
  while (!(await claveNueva(c, nombre))) {
    if (c.interrupcion?.pendiente || !c.teclado) return 1;
    c.preguntar('¿Intentar de nuevo? [s/N] ');
    if (!/^s/i.test((await c.teclado.leerLinea()) ?? '')) break;
  }
  c.escribir(`Cambiando la información de usuario para ${nombre}\nIntroduzca el nuevo valor, o presione INTRO para el predeterminado\n`);
  const datos: string[] = [];
  for (const campo of ['Nombre completo', 'Número de habitación', 'Teléfono del trabajo', 'Teléfono de casa', 'Otro']) {
    c.preguntar(`\t${campo} []: `);
    const r = (await c.teclado?.leerLinea()) ?? null;
    if (r === null && c.interrupcion?.pendiente) return 1;
    datos.push((r ?? '').replace(/[:,]/g, ''));
  }
  c.preguntar('¿Es correcta la información? [S/n] ');
  await c.teclado?.leerLinea();
  guardarUsuario(c.vfs, { ...u, comentario: datos.join(',').replace(/,$/, '') });
  info(c, `Adding new user \`${nombre}' to supplemental / extra groups \`users' ...`);
  info(c, `Añadiendo al usuario \`${nombre}' al grupo \`users' ...`);
  if (grupo(c.vfs, 'users')) meterEn(c, nombre, ['users']);
  return 0;
};

export const userdel: Comando = async (c) => {
  const o = opciones(c, { cortas: 'r', largas: { remove: 'r' }, otras: 'fRPZ', otrasLargas: ['force'], codigo: 2 });
  if (!o) return 2;
  if (o.resto.length !== 1) {
    await ayudaComoError(c);
    return 2;
  }
  const [nombre] = o.resto;
  const u = usuario(c.vfs, nombre);
  if (!u) {
    c.error('NO_EXISTE_USUARIO', `userdel: el usuario «${nombre}» no existe`);
    return 6;
  }
  if (c.shell.bashAbiertos().some((b) => b.usuario === nombre)) {
    c.error('DENEGADO', `userdel: user ${nombre} is currently used by process ${c.shell.bashAbiertos()[0].pid}`);
    return 8;
  }
  if (sinPermiso(c, 'passwd')) return 1;
  const propio = grupo(c.vfs, nombre);
  borrarUsuario(c.vfs, nombre);
  if (propio) {
    if (propio.gid === u.gid && !propio.miembros.some((m) => m !== nombre)) borrarGrupo(c.vfs, nombre);
    else if (propio.gid !== u.gid) c.error('VALOR_INCORRECTO', `userdel: group ${nombre} not removed because it is not the primary group of user ${nombre}.`);
  }
  if (!o.op.has('r')) return 0;
  c.avisar(`userdel: ${nombre} mail spool (/var/mail/${nombre}) not found`);
  const casa = rutaAbsoluta(u.casa);
  const n = c.vfs.buscar(casa);
  if (!n) {
    c.avisar(`userdel: ${nombre} directorio personal (${u.casa}) no encontrado`);
    return 0;
  }
  if (n.dueno !== nombre) {
    c.error('DENEGADO', `userdel: ${u.casa} no pertenece a ${nombre}, no se eliminará`);
    return 12;
  }
  const madre = c.vfs.buscar(rutaPadre(casa)!);
  if (madre?.tipo === 'carpeta') c.vfs.quitar(madre, n.nombre);
  return 0;
};

export const groupadd: Comando = async (c) => {
  const o = conValores(c, { g: 'gid', f: 'force', r: 'system' }, 'fr', 'KopRPU');
  if (!o || o.resto.length !== 1) {
    await ayudaComoError(c);
    return 2;
  }
  const [nombre] = o.resto;
  if (grupo(c.vfs, nombre)) {
    if (o.valores.has('f')) return 0;
    c.error('USUARIO_REPETIDO', `groupadd: el grupo «${nombre}» ya existe`);
    return 9;
  }
  if (!/^[A-Za-z_][\w.-]*\$?$/.test(nombre)) {
    c.error('VALOR_INCORRECTO', `groupadd: «${nombre}» no es un nombre de grupo válido`);
    return 3;
  }
  if (sinPermiso(c, 'group')) return 10;
  const gid = o.valores.has('g') ? Number(o.valores.get('g')) : numeroLibre(c.vfs, ['gid']);
  if (grupos(c.vfs).some((g) => g.gid === gid)) {
    c.error('USUARIO_REPETIDO', `groupadd: el GID «${gid}» ya existe`);
    return 4;
  }
  guardarGrupo(c.vfs, { nombre, gid, miembros: [] });
  return 0;
};

export const addgroup: Comando = (c) => {
  if (soloRoot(c, 'añadir un usuario o un grupo al sistema')) return 54;
  const [nombre] = c.args;
  if (c.args.length === 2) return adduser(c);
  if (nombre === undefined || nombre.startsWith('-')) {
    c.error('FALTA_ARGUMENTO', 'fatal: Se permiten uno o dos nombres.');
    return 1;
  }
  if (grupo(c.vfs, nombre)) {
    c.error('USUARIO_REPETIDO', `fatal: El grupo \`${nombre}' ya existe.`);
    return 1;
  }
  const gid = numeroLibre(c.vfs, ['gid']);
  info(c, 'Selecting GID from range 1000 to 59999 ...');
  info(c, `Añadiendo el grupo \`${nombre}' (GID ${gid}) ...`);
  guardarGrupo(c.vfs, { nombre, gid, miembros: [] });
  return 0;
};

/** El usuario que tiene ese grupo como principal, si hay alguno. */
const principalDe = (c: Ctx, gid: number) => usuarios(c.vfs).find((u) => u.gid === gid);

export const groupdel: Comando = async (c) => {
  const o = opciones(c, { otras: 'fRP', codigo: 2 });
  if (!o) return 2;
  if (o.resto.length !== 1) {
    await ayudaComoError(c);
    return 2;
  }
  const [nombre] = o.resto;
  const g = grupo(c.vfs, nombre);
  if (!g) {
    c.error('NO_EXISTE_GRUPO', `groupdel: el grupo «${nombre}» no existe`);
    return 6;
  }
  const de = principalDe(c, g.gid);
  if (de) {
    c.error('DENEGADO', `groupdel: no se pudo eliminar el grupo primario del usuario «${de.nombre}»`);
    return 8;
  }
  if (sinPermiso(c, 'group')) return 10;
  borrarGrupo(c.vfs, nombre);
  return 0;
};

/** `delgroup grupo` o `delgroup usuario grupo`. */
export const delgroup: Comando = (c) => {
  if (soloRoot(c, 'eliminar un usuario o un grupo del sistema')) return 54;
  const args = c.args.filter((a) => !a.startsWith('-'));
  if (args.length < c.args.length || !args.length || args.length > 2) {
    c.error('FALTA_ARGUMENTO', 'fatal: Se permiten uno o dos nombres.');
    return 1;
  }
  const nombre = args[args.length - 1];
  const g = grupo(c.vfs, nombre);
  if (args.length === 1 && c.nombre === 'deluser') return borrarConDeluser(c, nombre);
  if (args.length === 2) {
    const [quien] = args;
    if (!usuario(c.vfs, quien)) {
      c.error('NO_EXISTE_USUARIO', `fatal: El usuario \`${quien}' no existe.`);
      return 21;
    }
    if (!g) {
      c.error('NO_EXISTE_GRUPO', `fatal: El grupo \`${nombre}' no existe.`);
      return 31;
    }
    if (!g.miembros.includes(quien)) {
      c.error('VALOR_INCORRECTO', usuario(c.vfs, quien)!.gid === g.gid ? 'fatal: No puede eliminar al usuario de su grupo primario.' : `fatal: El usuario \`${quien}' no es un miembro del grupo ${nombre}.`);
      return 42;
    }
    info(c, `Eliminando al usuario \`${quien}' del grupo \`${nombre}' ...`);
    guardarGrupo(c.vfs, { ...g, miembros: g.miembros.filter((m) => m !== quien) });
    return 0;
  }
  if (!g) {
    c.error('NO_EXISTE_GRUPO', `fatal: El grupo \`${nombre}' no existe.`);
    return 31;
  }
  const de = principalDe(c, g.gid);
  if (de) {
    c.error('DENEGADO', `fatal: \`${de.nombre}' todavía tiene a \`${nombre}' como su grupo primario!`);
    return 82;
  }
  info(c, `Eliminando al grupo \`${nombre}' ...`);
  borrarGrupo(c.vfs, nombre);
  return 0;
};

function borrarConDeluser(c: Ctx, nombre: string): number {
  if (!usuario(c.vfs, nombre)) {
    c.error('NO_EXISTE_USUARIO', `fatal: El usuario \`${nombre}' no existe.`);
    return 21;
  }
  info(c, `Eliminando al usuario \`${nombre}' ...`);
  const propio = grupo(c.vfs, nombre);
  borrarUsuario(c.vfs, nombre);
  if (propio && !principalDe(c, propio.gid)) borrarGrupo(c.vfs, nombre);
  return 0;
}

export const usermod: Comando = async (c) => {
  const o = conValores(c, { g: 'gid', G: 'groups', a: 'append', d: 'home', s: 'shell', l: 'login', c: 'comment', L: 'lock', U: 'unlock' }, 'aLU', 'efmopruRvVwWPZ');
  if (!o || o.resto.length !== 1 || !o.valores.size) {
    await ayudaComoError(c);
    return 2;
  }
  const v = o.valores;
  const [nombre] = o.resto;
  if (v.has('a') && !v.has('G')) {
    c.error('FALTA_ARGUMENTO', `usermod: la opción -a solo está permitida con la opción -G\n${prueba(c)}`);
    return 2;
  }
  const u = usuario(c.vfs, nombre);
  if (!u) {
    c.error('NO_EXISTE_USUARIO', `usermod: el usuario «${nombre}» no existe`);
    return 6;
  }
  const varios = v.has('G') ? listaGrupos(c, v.get('G')!) : null;
  if (v.has('G') && !varios) return 6;
  const principal = v.has('g') ? listaGrupos(c, v.get('g')!) : null;
  if (v.has('g') && !principal) return 6;
  if (sinPermiso(c, 'passwd')) return 1;
  if (principal) u.gid = grupo(c.vfs, principal[0])!.gid;
  if (v.has('d')) u.casa = v.get('d')!;
  if (v.has('s')) u.shell = v.get('s')!;
  if (v.has('c')) u.comentario = v.get('c')!;
  guardarUsuario(c.vfs, u);
  if (varios) {
    // Sin -a, los grupos que no estén en la lista se pierden.
    if (!v.has('a')) for (const g of grupos(c.vfs)) if (g.miembros.includes(nombre) && !varios.includes(g.nombre)) guardarGrupo(c.vfs, { ...g, miembros: g.miembros.filter((m) => m !== nombre) });
    meterEn(c, nombre, varios);
  }
  if (v.has('l') || v.has('L') || v.has('U')) {
    c.aula('FUERA_DE_AULA', 'Esa opción de «usermod» existe en Linux, pero no está en este simulador.');
    return 1;
  }
  return 0;
};

