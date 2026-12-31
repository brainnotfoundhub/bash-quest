// El equipo: procesos, disco, sistema, paquetes, copias y apagado.

import { PAQUETES_APT, instalados, instalar as instalarPaquetes, desinstalar } from '../conocidas';
import { usuario } from '../cuentas';
import { type Proceso, procesos } from '../procesos';
import { type RutaAbs, formatearRuta, resolverRuta, rutaAbsoluta } from '../rutas';
import { EQUIPO, textoPermisos } from '../usuarios';
import type { Carpeta, Nodo } from '../vfs';
import { type Comando, type Ctx, MENSAJE, mirar, opciones, prueba, unir } from './comun';
import { ayudaComoError } from './sistema';

const dos = (n: number) => String(n).padStart(2, '0');
const hhmm = (d: Date) => `${dos(d.getHours())}:${dos(d.getMinutes())}`;

// ------------------------------------------------------------------ ps y top

/** Los procesos guardados más los que hay en marcha ahora: los bash abiertos y la propia orden. */
function enMarcha(c: Ctx, orden: string): Proceso[] {
  const ahora = c.vfs.reloj.ahora().getTime();
  const suelto = (pid: number, ppid: number, quien: string, estado: string, texto: string, memoria: number): Proceso => ({ pid, ppid, usuario: quien, tty: 'pts/0', estado, inicio: ahora, fin: 0, tiempo: 0, cpu: 0, memoria, caracter: '', orden: texto });
  const abiertos = c.shell.bashAbiertos();
  const ultimo = abiertos[abiertos.length - 1];
  let padre = ultimo.pid;
  const bash = abiertos.map((b, i) => suelto(b.pid, b.ppid, b.usuario, i === 0 ? 'Ss' : 'S', b.orden, 5248));
  if (c.estado.script !== null && !c.estado.incluido && c.estado.pid !== padre) {
    bash.push(suelto(c.estado.pid, padre, c.vfs.quien.usuario, 'S+', `/bin/bash ${c.estado.script}`, 3328));
    padre = c.estado.pid;
  }
  return [...procesos(c.vfs), ...bash, suelto(c.shell.nuevoPid(), padre, c.vfs.quien.usuario, 'R+', orden, 4096)].sort((a, b) => a.pid - b.pid);
}

/** `CMD`: el programa sin ruta ni opciones, como lo guarda el núcleo (15 letras). */
function corto(orden: string): string {
  if (orden.startsWith('[')) return orden.slice(1, -1);
  const p = orden.split(' ');
  const nombre = (/^\/bin\/(ba)?sh$/.test(p[0]) && p[1] ? p[1] : p[0]).replace(/^-|:$/g, '').split('/').pop()!;
  return (nombre === 'init' ? 'systemd' : nombre).slice(0, 15);
}

const reloj = (s: number) => `${dos(Math.floor(s / 3600))}:${dos(Math.floor(s / 60) % 60)}:${dos(s % 60)}`;
const nice = (p: Proceso) => (p.estado.includes('<') ? -20 : 0);

const USO_PS = `
Uso:
 ps [opciones]

 Intente «ps --ayuda <simple|lista|salida|hilos|varios|todo>»
  o «ps --ayuda <s|l|o|t|m|a>»
 para más texto de ayuda.

Para más información vea ps(1).`;

export const ps: Comando = (c) => {
  const op = new Set<string>();
  let quien: string[] | null = null;
  const cola = [...c.args];
  while (cola.length) {
    const a = cola.shift()!;
    if (/^\d+$/.test(a)) continue;
    const bsd = !a.startsWith('-');
    for (let i = bsd ? 0 : 1; i < a.length; i++) {
      const o = a[i];
      if (o === 'u' && !bsd) {
        const v = a.slice(i + 1) || cola.shift();
        if (v === undefined) {
          // «ps -u» sin nombre: el formato de usuario, como «ps u».
          op.add('U');
          break;
        }
        quien = v.split(',');
        for (const n of quien)
          if (!usuario(c.vfs, n)) {
            c.error('NO_EXISTE_USUARIO', `error: no existe el nombre del usuario\n${USO_PS}`);
            return 1;
          }
        break;
      }
      if (bsd && 'aux'.includes(o)) op.add(o === 'u' ? 'U' : o === 'a' ? 'a' : 'x');
      else if ('axeAfFl'.includes(o)) op.add(o === 'A' ? 'e' : o);
      else if ('CdgGjLmMnNopstTUVwyZHck'.includes(o)) {
        c.aula('FUERA_DE_AULA', `La opción -${o} de «ps» existe en Linux, pero no está en este simulador.`);
        return 1;
      } else {
        c.error('OPCION_INCORRECTA', `error: Opción SysV no soportada\n${USO_PS}`);
        return 1;
      }
    }
  }
  const todos = enMarcha(c, ['ps', ...c.args].join(' '));
  const yo = c.vfs.quien.usuario;
  const bsd = op.has('x') || op.has('U');
  const lista = todos.filter((p) => {
    if (op.has('e') || (op.has('a') && op.has('x'))) return true;
    if (quien) return quien.includes(p.usuario) || op.has('x');
    if (op.has('x')) return p.usuario === yo;
    // «-a»: los de cualquier terminal menos el bash que manda en cada uno.
    if (op.has('a')) return p.tty !== '?' && !p.estado.startsWith('Ss');
    return p.tty === 'pts/0' && p.usuario === yo;
  });
  const hoy = c.vfs.reloj.ahora();
  const hora = (p: Proceso) => {
    const d = new Date(p.inicio);
    return hoy.getTime() - p.inicio > 86_400_000 ? (d.getFullYear() === hoy.getFullYear() ? `${d.toLocaleString('es', { month: 'short' })}${dos(d.getDate())}` : String(d.getFullYear())) : hhmm(d);
  };
  const uid = (p: Proceso) => String(usuario(c.vfs, p.usuario)?.uid ?? 0);
  const vsz = (p: Proceso) => Math.round(p.memoria * 1.7);
  const pid = (n: number, ancho = 7) => String(n).padStart(ancho);
  const l: string[] = [];
  const nombre = (p: Proceso) => (p.usuario.length > 8 ? `${p.usuario.slice(0, 7)}+` : p.usuario).padEnd(8);
  const minutos = (p: Proceso) => `${Math.floor(p.tiempo / 60)}:${dos(p.tiempo % 60)}`;
  if (op.has('U')) {
    l.push('USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND');
    for (const p of lista) l.push(`${nombre(p)} ${pid(p.pid)} ${p.cpu.toFixed(1).padStart(4)} ${(p.memoria / 80326).toFixed(1).padStart(4)} ${pid(vsz(p), 6)} ${pid(p.memoria, 5)} ${p.tty.padEnd(8)} ${p.estado.padEnd(4)} ${hora(p)} ${minutos(p).padStart(6)} ${p.orden}`);
  } else if (op.has('l') && bsd) {
    l.push('F   UID     PID    PPID PRI  NI    VSZ   RSS WCHAN  STAT TTY        TIME COMMAND');
    for (const p of lista) l.push(`${p.usuario === 'root' && p.pid === 1 ? 4 : p.tty === '?' ? 1 : 0} ${pid(+uid(p), 5)} ${pid(p.pid)} ${pid(p.ppid)} ${pid(20 + nice(p), 3)} ${pid(nice(p), 3)} ${pid(vsz(p), 6)} ${pid(p.memoria, 5)} -      ${p.estado.padEnd(4)} ${p.tty.padEnd(8)} ${minutos(p).padStart(6)} ${p.orden}`);
  } else if (op.has('l')) {
    l.push('F S   UID     PID    PPID  C PRI  NI ADDR SZ WCHAN  TTY          TIME CMD');
    for (const p of lista) l.push(`${p.estado.startsWith('Ss') ? 4 : 0} ${p.estado[0]} ${pid(+uid(p), 5)} ${pid(p.pid)} ${pid(p.ppid)} ${pid(Math.round(p.cpu), 2)} ${pid(80 + nice(p), 3)} ${pid(nice(p), 3)} - ${pid(Math.round(vsz(p) / 4), 5)} ${p.estado[0] === 'R' ? '-     ' : 'do_wai'} ${p.tty.padEnd(8)} ${reloj(p.tiempo)} ${corto(p.orden)}`);
  } else if (op.has('F') || op.has('f')) {
    const mas = op.has('F');
    l.push(mas ? 'UID          PID    PPID  C    SZ   RSS PSR STIME TTY          TIME CMD' : 'UID          PID    PPID  C STIME TTY          TIME CMD');
    for (const p of lista) l.push(`${nombre(p)} ${pid(p.pid)} ${pid(p.ppid)} ${pid(Math.round(p.cpu), 2)}${mas ? ` ${pid(Math.round(vsz(p) / 4), 5)} ${pid(p.memoria, 5)} ${pid(p.pid % 4, 3)}` : ''} ${hora(p).padEnd(5)} ${p.tty.padEnd(8)} ${reloj(p.tiempo)} ${p.orden}`);
  } else if (bsd) {
    l.push('    PID TTY      STAT   TIME COMMAND');
    for (const p of lista) l.push(`${pid(p.pid)} ${p.tty.padEnd(8)} ${p.estado.padEnd(4)} ${minutos(p).padStart(6)} ${p.orden}`);
  } else {
    l.push('    PID TTY          TIME CMD');
    for (const p of lista) l.push(`${pid(p.pid)} ${p.tty.padEnd(8)} ${reloj(p.tiempo)} ${corto(p.orden)}`);
  }
  for (const x of l) c.escribir(`${c.aPantalla ? x.slice(0, c.ancho) : x}\n`);
  return 0;
};

const coma = (n: number, decimales = 1) => n.toFixed(decimales).replace('.', ',');

export const top: Comando = async (c) => {
  if (c.args.length) {
    c.aula('FUERA_DE_AULA', 'En este simulador «top» se usa sin opciones.');
    return 1;
  }
  const lista = enMarcha(c, 'top').sort((a, b) => b.cpu - a.cpu || a.pid - b.pid);
  const pintar = () => {
    const ahora = c.vfs.reloj.ahora();
    const cpu = Math.min(100, lista.reduce((s, p) => s + p.cpu, 0) / 4);
    const activos = lista.filter((p) => p.estado[0] === 'R').length;
    const l = [
      `top - ${hhmm(ahora)}:${dos(ahora.getSeconds())} up 4017 days,  1 user,  load average: ${coma(cpu / 25, 2)}, ${coma(cpu / 30, 2)}, ${coma(cpu / 40, 2)}`,
      `Tareas: ${pad(lista.length)} total, ${pad(activos)} ejecutar, ${pad(lista.length - activos)} hibernar, ${pad(0)} detener, ${pad(0)} zombie`,
      `%Cpu(s): ${coma(cpu).padStart(4)} us,  0,0 sy,  0,0 ni, ${coma(100 - cpu).padStart(4)} id,  0,0 wa,  0,0 hi,  0,0 si,  0,0 st`,
      'MiB Mem :   7844,4 total,   5873,7 libre,   1151,0 usado,   1082,5 búf/caché',
      'MiB Intercambio:   2048,0 total,   2048,0 libre,      0,0 usado.   6693,5 dispon',
      '',
      '    PID USUARIO   PR  NI    VIRT    RES    SHR S  %CPU  %MEM     HORA+ ORDEN',
      ...lista.map((p) => {
        const n = nice(p);
        const quien = p.usuario.length > 8 ? `${p.usuario.slice(0, 7)}+` : p.usuario;
        const orden = corto(p.orden);
        const v = Math.round(p.memoria * 1.7);
        return `${String(p.pid).padStart(7)} ${quien.padEnd(9)} ${String(20 + n).padStart(2)} ${String(n).padStart(3)} ${String(v).padStart(7)} ${String(p.memoria).padStart(6)} ${String(Math.round(p.memoria * 0.7)).padStart(6)} ${p.estado[0]} ${coma(p.cpu).padStart(5)} ${coma(p.memoria / 80326).padStart(5)} ${`${Math.floor(p.tiempo / 60)}:${dos(p.tiempo % 60)}.00`.padStart(9)} ${orden.length > 8 ? `${orden.slice(0, 7)}+` : orden}`;
      }),
    ];
    return l.slice(0, Math.max(9, c.alto - 1)).map((x) => `${x}\n`).join('');
  };
  if (!c.aPantalla || !c.teclado) {
    c.escribir(pintar());
    return 0;
  }
  // En el equipo real se refresca solo; aquí, con cada tecla.
  for (;;) {
    c.limpiar();
    c.escribir(pintar());
    const t = await c.teclado.leerTecla();
    if (t === null || t === 'q' || t === 'Q') break;
  }
  // Con Ctrl+C también sale bien: es una de sus formas normales de cerrarse.
  c.interrupcion?.atender();
  return 0;
};
const pad = (n: number) => String(n).padStart(3);

export const sleep: Comando = async (c) => {
  if (!c.args.length) {
    c.error('FALTA_ARGUMENTO', `sleep: falta un operando\n${prueba(c)}`);
    return 1;
  }
  let ms = 0;
  for (const a of c.args) {
    const m = /^(\d+(?:[.,]\d+)?|[.,]\d+)([smhd]?)$/.exec(a);
    if (!m) {
      c.error('VALOR_INCORRECTO', `sleep: intervalo de tiempo inválido «${a}»\n${prueba(c)}`);
      return 1;
    }
    ms += Number(m[1].replace(',', '.')) * { '': 1, s: 1, m: 60, h: 3600, d: 86400 }[m[2]]! * 1000;
  }
  return (await c.esperar(ms)) ? 0 : 130;
};

// ------------------------------------------------------------------ disco

const DISCOS = [
  ['tmpfs', 803272, 1256, 802016, '/run', '785M', '1,3M', '784M'],
  ['/dev/sda2', 25106692, 10341528, 13464460, '/', '24G', '9,9G', '13G'],
  ['tmpfs', 4016348, 0, 4016348, '/dev/shm', '3,9G', '0', '3,9G'],
  ['tmpfs', 5120, 8, 5112, '/run/lock', '5,0M', '8,0K', '5,0M'],
  ['tmpfs', 803268, 196, 803072, '/run/user/1001', '785M', '196K', '785M'],
] as const;

export const df: Comando = (c) => {
  const o = opciones(c, { cortas: 'hk', largas: { 'human-readable': 'h' }, otras: 'aBHilPtTvx', otrasLargas: ['all', 'inodes', 'type', 'total', 'sync', 'output'] });
  if (!o) return 1;
  let codigo = 0;
  const ver: (typeof DISCOS)[number][] = [];
  if (!o.resto.length) ver.push(...DISCOS);
  for (const f of o.resto) {
    const r = mirar(c, f);
    if (!r.ok) {
      c.error(r.error, `df: ${f}: ${MENSAJE[r.error]}`);
      codigo = 1;
      continue;
    }
    const ruta = formatearRuta(c.resolver(f));
    ver.push([...DISCOS].filter((d) => d[4] === '/' || ruta === d[4] || ruta.startsWith(`${d[4]}/`)).sort((a, b) => b[4].length - a[4].length)[0]);
  }
  if (!ver.length) return codigo;
  const h = o.op.has('h');
  const filas = ver.map((d) => (h ? [d[0], d[5], d[6], d[7], '', d[4]] : [d[0], String(d[1]), String(d[2]), String(d[3]), '', d[4]]));
  ver.forEach((d, i) => (filas[i][4] = `${Math.ceil((d[2] * 100) / (d[2] + d[3]))}%`));
  const cab = h ? ['S.ficheros', 'Tamaño', 'Usados', 'Disp', 'Uso%', 'Montado en'] : ['S.ficheros', 'bloques de 1K', 'Usados', 'Disponibles', 'Uso%', 'Montado en'];
  const ancho = cab.map((t, i) => Math.max(t.length, i === 0 ? 14 : 0, ...filas.map((f) => f[i].length)));
  // La captura deja «Usados» a 7: el ancho lo marca el dato más largo.
  for (const f of [cab, ...filas]) c.escribir(`${f.map((t, i) => (i === 0 ? t.padEnd(ancho[0]) : i === 5 ? t : t.padStart(ancho[i]))).join(' ')}\n`);
  return codigo;
};

const bytes = (t: string) => new TextEncoder().encode(t).length;
const bloques = (n: Nodo) => (n.tipo === 'carpeta' ? 4 : Math.ceil(bytes(n.contenido) / 4096) * 4);

export const du: Comando = (c) => {
  const o = opciones(c, { cortas: 'hsak', largas: { 'human-readable': 'h', summarize: 's', all: 'a' }, otras: '0bBcdDHlLmPStxX', otrasLargas: ['max-depth', 'total', 'bytes', 'exclude'] });
  if (!o) return 1;
  let codigo = 0;
  const linea = (k: number, ruta: string) => {
    const t = !o.op.has('h') ? String(k) : k === 0 ? '0' : k < 1024 ? (k < 10 ? `${k},0K` : `${k}K`) : k < 10240 ? `${coma(Math.ceil(k / 102.4) / 10)}M` : `${Math.ceil(k / 1024)}M`;
    c.escribir(`${t}\t${ruta}\n`);
  };
  const medir = (n: Nodo, ruta: string, primero: boolean): number => {
    let total = bloques(n);
    if (n.tipo === 'carpeta') {
      if (!c.vfs.puede(n, 4)) {
        c.error('DENEGADO', `du: no se puede leer el directorio '${ruta}': ${MENSAJE.DENEGADO}`);
        codigo = 1;
      } else for (const h of n.hijos.values()) total += medir(h, unir(ruta, h.nombre), false);
    }
    if (primero || (!o.op.has('s') && (n.tipo === 'carpeta' || o.op.has('a')))) linea(total, ruta);
    return total;
  };
  for (const f of o.resto.length ? o.resto : ['.']) {
    const r = mirar(c, f);
    if (r.ok) medir(r.valor, f, true);
    else {
      c.error(r.error, `du: no se puede acceder a '${f}': ${MENSAJE[r.error]}`);
      codigo = 1;
    }
  }
  return codigo;
};

// ------------------------------------------------------------------ sistema

export const uname: Comando = (c) => {
  const o = opciones(c, { cortas: 'asnrvmpio', largas: { all: 'a', 'kernel-name': 's', nodename: 'n', 'kernel-release': 'r', 'kernel-version': 'v', machine: 'm', processor: 'p', 'hardware-platform': 'i', 'operating-system': 'o' } });
  if (!o) return 1;
  if (o.resto.length) {
    c.error('DEMASIADOS_ARGUMENTOS', `uname: operando extra «${o.resto[0]}»\n${prueba(c)}`);
    return 1;
  }
  const v: [string, string][] = [['s', 'Linux'], ['n', EQUIPO], ['r', '6.8.0-51-generic'], ['v', '#52-Ubuntu SMP PREEMPT_DYNAMIC Thu Dec  5 13:09:44 UTC 2024'], ['m', 'x86_64'], ['p', 'x86_64'], ['i', 'x86_64'], ['o', 'GNU/Linux']];
  c.escribir(`${v.filter(([l]) => o.op.has('a') || o.op.has(l) || (!o.op.size && l === 's')).map((x) => x[1]).join(' ')}\n`);
  return 0;
};

export const logname: Comando = (c) => {
  if (c.args.length) {
    c.error('DEMASIADOS_ARGUMENTOS', `logname: operando extra «${c.args[0]}»\n${prueba(c)}`);
    return 1;
  }
  // Quien abrió la sesión, aunque ahora sea root.
  c.escribir(`${c.shell.bashAbiertos()[0].usuario}\n`);
  return 0;
};

// ------------------------------------------------------------------ paquetes

const LEYENDO = 'Leyendo lista de paquetes... Hecho\n';
const PASOS = `${LEYENDO}Creando árbol de dependencias... Hecho\nLeyendo la información de estado... Hecho\n`;
const BLOQUEO = 'E: No se pudo abrir el fichero de bloqueo «/var/lib/dpkg/lock-frontend» - open (13: Permiso denegado)\nE: No se pudo obtener el bloqueo de la interfaz dpkg (/var/lib/dpkg/lock-frontend). ¿Es usted superusuario?';
const LISTAS = 'E: No se pudo abrir el fichero de bloqueo «/var/lib/apt/lists/lock» - open (13: Permiso denegado)\nE: No se pudo bloquear el directorio /var/lib/apt/lists/\nW: Se produjo un problema al desligar el fichero /var/cache/apt/pkgcache.bin - RemoveCaches (13: Permiso denegado)\nW: Se produjo un problema al desligar el fichero /var/cache/apt/srcpkgcache.bin - RemoveCaches (13: Permiso denegado)';

/** Paquetes que ya vienen y no se pueden quitar aquí. */
const BASE = new Set(['bash', 'coreutils', 'grep', 'findutils', 'sudo', 'tar', 'apt', 'man-db', 'procps', 'iproute2', 'iputils-ping', 'adduser', 'passwd']);

export const aptGet: Comando = async (c) => {
  const [accion, ...resto] = c.args.filter((a) => !['-y', '--yes', '--assume-yes'].includes(a));
  const siempre = c.args.length !== resto.length + (accion === undefined ? 0 : 1);
  const root = c.vfs.quien.uid === 0;
  const { ayudaDe } = await import('./sistema');
  if (accion === undefined || accion === 'help') {
    await ayudaDe({ ...c, nombre: 'apt-get' }, false);
    return accion === undefined ? 1 : 0;
  }
  const paquetes = resto.filter((x) => !x.startsWith('-'));
  if (accion.startsWith('-') || paquetes.length < resto.length) {
    const mala = [accion, ...resto].find((x) => x.startsWith('-'))!;
    c.aula('FUERA_DE_AULA', `La opción ${mala} de «${c.nombre}» no está en este simulador.`);
    return 100;
  }
  if (c.nombre === 'apt') c.avisar('\nWARNING: apt does not have a stable CLI interface. Use with caution in scripts.\n');
  if (accion === 'update') {
    if (!root) {
      c.escribir(LEYENDO);
      c.error('HACE_FALTA_ROOT', LISTAS);
      return 100;
    }
    if (c.vfs.leerFichero(RED_CAIDA).ok) {
      for (const s of ['noble', 'noble-updates', 'noble-backports']) c.escribir(`Ign:1 http://archive.ubuntu.com/ubuntu ${s} InRelease\n`);
      c.escribir(LEYENDO);
      c.error('SIN_RED', "W: Fallo al obtener http://archive.ubuntu.com/ubuntu/dists/noble/InRelease  Fallo temporal al resolver «archive.ubuntu.com»\nW: No se han podido descargar algunos archivos de índice, se han omitido, o se han utilizado unos antiguos en su lugar.");
      return 0;
    }
    for (const [i, [servidor, s]] of [['archive', 'noble'], ['archive', 'noble-updates'], ['security', 'noble-security'], ['archive', 'noble-backports']].entries()) {
      if (!(await c.esperar(250))) return 130;
      c.escribir(`Obj:${i + 1} http://${servidor}.ubuntu.com/ubuntu ${s} InRelease\n`);
    }
    c.escribir(LEYENDO);
    return 0;
  }
  if (accion === 'upgrade') {
    if (!root) {
      c.error('HACE_FALTA_ROOT', BLOQUEO);
      return 100;
    }
    c.escribir(`${PASOS}Calculando la actualización... Hecho\n0 actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\n`);
    return 0;
  }
  if (accion !== 'install' && accion !== 'remove') {
    if (['purge', 'autoremove', 'source', 'dist-upgrade', 'clean', 'download', 'search', 'show', 'list', 'reinstall', 'check'].includes(accion)) c.aula('FUERA_DE_AULA', `«${c.nombre} ${accion}» existe en Linux, pero no está en este simulador.`);
    else c.error('VALOR_INCORRECTO', `E: Operación no válida: ${accion}`);
    return 100;
  }
  if (!root) {
    c.error('HACE_FALTA_ROOT', BLOQUEO);
    return 100;
  }
  c.escribir(PASOS);
  const hay = instalados(c.vfs);
  for (const p of paquetes)
    if (!Object.hasOwn(PAQUETES_APT, p) && !BASE.has(p)) {
      c.error('NO_EXISTE_PAQUETE', `E: No se ha podido localizar el paquete ${p}`);
      return 100;
    }
  const cuenta = (n: number, quita: number) => `0 actualizados, ${n} nuevos se instalarán, ${quita} para eliminar y 0 no actualizados.\n`;
  if (accion === 'remove') {
    const fuera = paquetes.filter((p) => hay.includes(p));
    for (const p of paquetes) if (!fuera.includes(p) && !BASE.has(p)) c.escribir(`El paquete «${p}» no está instalado, no se eliminará\n`);
    if (paquetes.some((p) => BASE.has(p))) {
      c.aula('FUERA_DE_AULA', 'Ese paquete lo necesita el sistema. En este simulador no se puede quitar.');
      return 100;
    }
    if (!fuera.length) {
      c.escribir(cuenta(0, 0));
      return 0;
    }
    c.escribir(`Los siguientes paquetes se ELIMINARÁN:\n  ${fuera.join(' ')}\n${cuenta(0, fuera.length)}Se liberarán ${PAQUETES_APT[fuera[0]].ocupa} después de esta operación.\n`);
    if (!siempre && !(await seguir(c))) return 1;
    for (const p of fuera) c.escribir(`(Leyendo la base de datos ... 151206 ficheros o directorios instalados actualmente.)\nDesinstalando ${p} (${PAQUETES_APT[p].version}) ...\n`);
    c.escribir('Procesando disparadores para man-db (2.12.0-4build2) ...\n');
    desinstalar(c.vfs, fuera);
    return 0;
  }
  const nuevos = paquetes.filter((p) => !hay.includes(p) && !BASE.has(p));
  for (const p of paquetes) if (!nuevos.includes(p)) c.escribir(`${p} ya está en su versión más reciente${PAQUETES_APT[p] ? ` (${PAQUETES_APT[p].version})` : ''}.\n`);
  if (!nuevos.length) {
    c.escribir(cuenta(0, 0));
    return 0;
  }
  const p0 = PAQUETES_APT[nuevos[0]];
  c.escribir(`Se instalarán los siguientes paquetes NUEVOS:\n  ${nuevos.join(' ')}\n${cuenta(nuevos.length, 0)}Se necesita descargar ${p0.baja} de archivos.\nSe utilizarán ${p0.ocupa} de espacio de disco adicional después de esta operación.\n`);
  if (c.vfs.leerFichero(RED_CAIDA).ok) {
    c.error('SIN_RED', `E: Fallo al obtener http://archive.ubuntu.com/ubuntu/pool/universe/${nuevos[0]}  Fallo temporal al resolver «archive.ubuntu.com»\nE: No se pudieron obtener algunos archivos, ¿quizás deba ejecutar «apt-get update» o deba intentarlo de nuevo con --fix-missing?`);
    return 100;
  }
  for (const [i, p] of nuevos.entries()) {
    const x = PAQUETES_APT[p];
    if (!(await c.esperar(400))) return 130;
    c.escribir(`Des:${i + 1} http://archive.ubuntu.com/ubuntu noble/universe amd64 ${p} amd64 ${x.version} [${x.baja}]\n`);
  }
  c.escribir(`Descargados ${p0.baja} en 0s (1.727 kB/s)\n`);
  for (const p of nuevos) {
    const v = PAQUETES_APT[p].version.replace(/^\d+:/, '');
    if (!(await c.esperar(300))) return 130;
    c.escribir(`Seleccionando el paquete ${p} previamente no seleccionado.\n(Leyendo la base de datos ... 151197 ficheros o directorios instalados actualmente.)\nPreparando para desempaquetar .../${p}_${v}_amd64.deb ...\nDesempaquetando ${p} (${PAQUETES_APT[p].version}) ...\nConfigurando ${p} (${PAQUETES_APT[p].version}) ...\n`);
  }
  c.escribir('Procesando disparadores para man-db (2.12.0-4build2) ...\n');
  instalarPaquetes(c.vfs, nuevos);
  return 0;
};

async function seguir(c: Ctx): Promise<boolean> {
  c.preguntar('¿Desea continuar? [S/n] ');
  const r = (await c.teclado?.leerLinea()) ?? 'n';
  if (/^(s|y|$)/i.test(r)) return true;
  c.escribir('Abortado.\n');
  return false;
}

/** Existe si la tarjeta de red está apagada (`ifconfig enp0s3 down`). */
export const RED_CAIDA = rutaAbsoluta('/run/red-caida');

// ------------------------------------------------------------------ tar

/** El fichero de copia guarda los datos en texto; el tamaño que enseña `ls` se calcula aparte. */
interface Pieza {
  ruta: string;
  tipo: Nodo['tipo'];
  modo: number;
  dueno: string;
  grupo: string;
  mtime: number;
  contenido: string;
}
const MARCA = 'ustar\u0000';
const MARCA_GZ = '\u001f\u008b';

/** Relleno para que la copia ocupe lo que ocuparía: bloques de 512 y total múltiplo de 10240. */
function empaquetar(piezas: Pieza[], gz: boolean): string {
  const datos = JSON.stringify(piezas);
  if (gz) return `${MARCA_GZ}${datos}`;
  const real = Math.ceil((piezas.reduce((s, p) => s + 512 + Math.ceil(bytes(p.contenido) / 512) * 512, 0) + 1024) / 10240) * 10240;
  const t = `${MARCA}${datos}`;
  return t + '\u0000'.repeat(Math.max(0, real - bytes(t)));
}
function desempaquetar(t: string): { piezas: Pieza[]; gz: boolean } | null {
  const marca = [MARCA, MARCA_GZ].find((m) => t.startsWith(m));
  if (!marca) return null;
  try {
    return { piezas: JSON.parse(t.slice(marca.length).replace(/\u0000+$/, '')) as Pieza[], gz: marca === MARCA_GZ };
  } catch {
    return null;
  }
}

const PISTA_TAR = "Pruebe 'tar --help' o 'tar --usage' para más información.";

export const tar: Comando = (c) => {
  const LARGAS: Record<string, string> = { create: 'c', extract: 'x', list: 't', verbose: 'v', gzip: 'z', file: 'f', directory: 'C' };
  const op = new Set<string>();
  const resto: string[] = [];
  let fichero: string | undefined;
  let destino: string | undefined;
  const cola = [...c.args];
  const falta = (o: string) => {
    c.error('FALTA_ARGUMENTO', `tar: la opción requiere un argumento -- '${o}'\n${PISTA_TAR}`);
    return 64;
  };
  let primera = true;
  while (cola.length) {
    const a = cola.shift()!;
    const larga = /^--([a-z-]+)(?:=(.*))?$/.exec(a);
    // «tar cvf copia.tar» también vale: la primera palabra puede ir sin guion.
    const vieja = primera && !a.startsWith('-');
    primera = false;
    if (larga) {
      const o = LARGAS[larga[1]];
      if (!o) {
        c.error('OPCION_INCORRECTA', `tar: opción no reconocida '${a}'\n${PISTA_TAR}`);
        return 64;
      }
      if (o === 'f') fichero = larga[2] ?? cola.shift();
      else if (o === 'C') destino = larga[2] ?? cola.shift();
      else op.add(o);
    } else if ((a.startsWith('-') && a.length > 1) || vieja) {
      const letras = a.replace(/^-/, '');
      for (let i = 0; i < letras.length; i++) {
        const o = letras[i];
        if (o === 'f' || o === 'C') {
          const v = vieja ? cola.shift() : letras.slice(i + 1) || cola.shift();
          if (v === undefined) return falta(o);
          if (o === 'f') fichero = v;
          else destino = v;
          if (!vieja) break;
        } else if ('cxtvz'.includes(o)) op.add(o);
        else if ('AdrujJkmpOPSWhlwUTXKNaBbGgiLMnoRsV'.includes(o)) {
          c.aula('FUERA_DE_AULA', `La opción -${o} de «tar» existe en Linux, pero no está en este simulador.`);
          return 1;
        } else {
          c.error('OPCION_INCORRECTA', `tar: opción incorrecta -- '${o}'\n${PISTA_TAR}`);
          return 64;
        }
      }
    } else resto.push(a);
  }
  const modos = ['c', 'x', 't'].filter((m) => op.has(m));
  if (modos.length !== 1) {
    c.error('FALTA_ARGUMENTO', `tar: ${modos.length ? 'No se pueden usar a la vez dos de estas opciones: -Acdtrux, --delete o --test-label' : "Debe especificar una de las opciones `-Acdtrux', '--delete' o '--test-label'"}\n${PISTA_TAR}`);
    return 2;
  }
  if (fichero === undefined) {
    c.error('FALTA_ARGUMENTO', modos[0] === 'c' ? 'tar: Se rechaza escribir el contenido del archivo en el terminal (¿falta la opción -f?)\ntar: Error is not recoverable: exiting now' : 'tar: Se rechaza leer el contenido del archivo del terminal (¿falta la opción -f?)\ntar: Error is not recoverable: exiting now');
    return 2;
  }
  let desde: RutaAbs = c.cwd;
  if (destino !== undefined) {
    const r = mirar(c, destino);
    if (!r.ok || r.valor.tipo !== 'carpeta') {
      const e = r.ok ? 'NO_ES_CARPETA' : r.error;
      c.error(e, `tar: ${destino}: No se puede efectuar open: ${MENSAJE[e]}\ntar: Error is not recoverable: exiting now`);
      return 2;
    }
    desde = c.resolver(destino);
  }
  const fallo = () => {
    c.avisar('tar: Se sale con estado de fallo debido a errores anteriores');
    return 2;
  };
  let mal = false;

  if (op.has('c')) {
    if (!resto.length) {
      c.error('FALTA_ARGUMENTO', `tar: Rechazo cobarde a crear un archivo vacío\n${PISTA_TAR}`);
      return 2;
    }
    const piezas: Pieza[] = [];
    let avisado = false;
    const meter = (n: Nodo, ruta: string) => {
      if (n.tipo === 'fichero' && !c.vfs.puede(n, 4)) {
        c.error('DENEGADO', `tar: ${ruta}: No se puede efectuar open: ${MENSAJE.DENEGADO}`);
        mal = true;
        return;
      }
      const visible = n.tipo === 'carpeta' && !ruta.endsWith('/') ? `${ruta}/` : ruta;
      if (op.has('v')) c.escribir(`${visible}\n`);
      piezas.push({ ruta: visible.replace(/^\/+/, ''), tipo: n.tipo, modo: n.modo, dueno: n.dueno, grupo: n.grupo, mtime: n.mtime.getTime(), contenido: n.tipo === 'fichero' ? n.contenido : '' });
      if (n.tipo !== 'carpeta') return;
      if (!c.vfs.puede(n, 4)) {
        c.error('DENEGADO', `tar: ${ruta}: No se puede efectuar open: ${MENSAJE.DENEGADO}`);
        mal = true;
      } else for (const h of n.hijos.values()) meter(h, unir(visible, h.nombre));
    };
    for (const f of resto) {
      const r = c.vfs.mirar(resolverRuta(f, desde));
      if (!r.ok) {
        c.error(r.error, `tar: ${f}: No se puede efectuar stat: ${MENSAJE[r.error]}`);
        mal = true;
        continue;
      }
      if (f.startsWith('/') && !avisado) {
        c.avisar("tar: Eliminando la `/' inicial de los nombres");
        avisado = true;
      }
      meter(r.valor, f);
    }
    const w = c.vfs.escribir(c.resolver(fichero), empaquetar(piezas, op.has('z')));
    if (!w.ok) {
      c.error(w.error, `tar: ${fichero}: No se puede efectuar open: ${MENSAJE[w.error]}\ntar: Error is not recoverable: exiting now`);
      return 2;
    }
    return mal ? fallo() : 0;
  }

  const r = mirar(c, fichero);
  const t = r.ok && r.valor.tipo === 'fichero' ? c.vfs.leer(r.valor) : null;
  if (!r.ok || !t?.ok) {
    const e = !r.ok ? r.error : (t && !t.ok ? t.error : 'ES_CARPETA');
    c.error(e, `tar: ${fichero}: No se puede efectuar ${e === 'ES_CARPETA' ? 'read' : 'open'}: ${MENSAJE[e]}\ntar: Error is not recoverable: exiting now`);
    return 2;
  }
  const d = desempaquetar(t.valor);
  if (!d) {
    c.error('VALOR_INCORRECTO', 'tar: Esto no parece un archivo tar\ntar: Se sale con estado de fallo debido a errores anteriores');
    return 2;
  }
  if (op.has('z') && !d.gz) {
    c.error('VALOR_INCORRECTO', '\ngzip: stdin: not in gzip format\ntar: Child returned status 1\ntar: Error is not recoverable: exiting now');
    return 2;
  }
  const quiere = (ruta: string) => !resto.length || resto.some((x) => ruta === x || ruta === `${x}/` || ruta.startsWith(`${x.replace(/\/$/, '')}/`));
  const elegidas = d.piezas.filter((p) => quiere(p.ruta));
  for (const x of resto)
    if (!d.piezas.some((p) => p.ruta.replace(/\/$/, '') === x.replace(/\/$/, '') || p.ruta.startsWith(`${x}/`))) {
      c.error('NO_EXISTE', `tar: ${x}: No se encuentra en el archivo`);
      mal = true;
    }
  if (op.has('t')) {
    let ancho = 0;
    for (const p of elegidas) {
      if (!op.has('v')) {
        c.escribir(`${p.ruta}\n`);
        continue;
      }
      const f = new Date(p.mtime);
      const quien = `${p.dueno}/${p.grupo}`;
      const tam = String(bytes(p.contenido));
      ancho = Math.max(ancho, 19, quien.length + 1 + tam.length);
      c.escribir(`${textoPermisos(p.tipo === 'carpeta', p.modo)} ${quien}${tam.padStart(ancho - quien.length)} ${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())} ${hhmm(f)} ${p.ruta}\n`);
    }
    return mal ? fallo() : 0;
  }
  const { quien } = c.vfs;
  for (const p of elegidas) {
    if (op.has('v')) c.escribir(`${p.ruta}\n`);
    const ruta = resolverRuta(p.ruta, desde);
    // Las carpetas de en medio se crean si faltan (cuando se saca un solo fichero).
    let ok = true;
    for (let i = desde.partes.length + 1; i <= ruta.partes.length - (p.tipo === 'carpeta' ? 0 : 1) && ok; i++) {
      const trozo = { partes: ruta.partes.slice(0, i) };
      if (c.vfs.buscar(trozo)) continue;
      const madre = c.vfs.carpetaPara(trozo);
      if (madre.ok) c.vfs.poner(madre.valor, c.vfs.carpetaNueva(trozo.partes[i - 1]) as Carpeta);
      else ok = false;
    }
    const w = !ok ? ({ ok: false, error: 'DENEGADO' } as const) : p.tipo === 'fichero' ? c.vfs.escribir(ruta, p.contenido) : ({ ok: true } as const);
    if (!w.ok) {
      c.error(w.error, `tar: ${p.ruta}: No se puede efectuar ${p.tipo === 'carpeta' ? 'mkdir' : 'open'}: ${MENSAJE[w.error]}`);
      mal = true;
      continue;
    }
    const n = c.vfs.buscar(ruta);
    if (!n) continue;
    n.mtime = new Date(p.mtime);
    n.modo = quien.uid === 0 ? p.modo : p.modo & ~0o002;
    if (quien.uid === 0 && usuario(c.vfs, p.dueno)) {
      n.dueno = p.dueno;
      n.grupo = p.grupo;
    }
  }
  return mal ? fallo() : 0;
};

// ------------------------------------------------------------------ apagar y reiniciar

/** Solo con contraseña: sin root, el sistema pide permiso aparte. */
const sinPermiso = (c: Ctx, que: string) => {
  if (c.vfs.quien.uid === 0) return false;
  c.error('HACE_FALTA_ROOT', `Call to ${que} failed: Interactive authentication required.`);
  return true;
};

const PROGRAMADO = rutaAbsoluta('/run/systemd/shutdown/scheduled');

/** Deja apuntado lo que ha pasado, para que el reto lo vea, y cierra el terminal si toca. */
function apagarYa(c: Ctx, que: 'apagado' | 'reinicio'): number {
  c.vfs.crearCarpeta({ partes: ['run', 'systemd', 'shutdown'] });
  c.vfs.escribirFichero(rutaAbsoluta('/run/systemd/shutdown/hecho'), `${que}\n`);
  const f = c.vfs.buscar(PROGRAMADO);
  if (f) c.vfs.quitar(c.vfs.buscar(rutaAbsoluta('/run/systemd/shutdown')) as Carpeta, 'scheduled');
  c.escribir(que === 'apagado' ? '\nBroadcast message from root@nave:\n\nThe system will power off now!\n\n' : '\nBroadcast message from root@nave:\n\nThe system will reboot now!\n\n');
  c.nota(que === 'apagado' ? 'En un equipo real, la pantalla se apagaría aquí. Este sigue encendido para que puedas continuar.' : 'En un equipo real, el sistema se reiniciaría aquí y habría que volver a entrar. Este ya ha vuelto.');
  return 0;
}

export const shutdown: Comando = (c) => {
  const op = new Set<string>();
  const resto: string[] = [];
  for (const a of c.args) {
    if (/^-[hrcPkHf]+$/.test(a)) for (const o of a.slice(1)) op.add(o);
    else if (a.startsWith('--')) op.add({ '--reboot': 'r', '--poweroff': 'P', '--halt': 'H' }[a] ?? '?');
    else if (a.startsWith('-')) op.add('?');
    else resto.push(a);
  }
  if (op.has('?')) {
    c.error('OPCION_INCORRECTA', `shutdown: unrecognized option '${c.args.find((a) => a.startsWith('-'))}'`);
    return 1;
  }
  const programado = c.vfs.buscar(PROGRAMADO);
  if (op.has('c')) {
    if (sinPermiso(c, 'CancelScheduledShutdown')) return 1;
    if (programado) c.vfs.quitar(c.vfs.buscar(rutaAbsoluta('/run/systemd/shutdown')) as Carpeta, 'scheduled');
    return 0;
  }
  const cuando = resto[0] ?? '+1';
  const ahora = c.vfs.reloj.ahora();
  let fecha: Date;
  const h = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(cuando);
  if (cuando === 'now' || cuando === '+0') fecha = ahora;
  else if (/^\+?\d+$/.test(cuando)) fecha = new Date(ahora.getTime() + Number(cuando) * 60_000);
  else if (h) {
    fecha = new Date(ahora);
    fecha.setHours(+h[1], +h[2], 0, 0);
    if (fecha <= ahora) fecha.setDate(fecha.getDate() + 1);
  } else {
    c.error('VALOR_INCORRECTO', `Failed to parse time specification: ${cuando}`);
    return 1;
  }
  if (sinPermiso(c, fecha === ahora ? (op.has('r') ? 'Reboot' : 'PowerOff') : 'ScheduleShutdown')) return 1;
  if (fecha === ahora) return apagarYa(c, op.has('r') ? 'reinicio' : 'apagado');
  c.vfs.crearCarpeta({ partes: ['run', 'systemd', 'shutdown'] });
  const minutos = Math.round((fecha.getTime() - ahora.getTime()) / 60_000);
  c.vfs.escribirFichero(PROGRAMADO, `MODE=${op.has('r') ? 'reboot' : 'poweroff'}\nMINUTOS=${minutos}\nHORA=${hhmm(fecha)}\n`);
  const dia = fecha.toLocaleString('en-US', { weekday: 'short' });
  c.avisar(`${op.has('r') ? 'Reboot' : 'Shutdown'} scheduled for ${dia} ${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())} ${hhmm(fecha)}:${dos(fecha.getSeconds())} CET, use 'shutdown -c' to cancel.`);
  return 0;
};

const directo =
  (que: 'apagado' | 'reinicio'): Comando =>
  async (c) => {
    if (c.args.length) {
      if (c.args[0].startsWith('-')) c.error('OPCION_INCORRECTA', `${c.nombre}: opción incorrecta -- «${c.args[0].replace(/^-+/, '')}»`);
      else await ayudaComoError(c);
      return 1;
    }
    return sinPermiso(c, que === 'apagado' ? 'PowerOff' : 'Reboot') ? 1 : apagarYa(c, que);
  };
export const reboot = directo('reinicio');
export const poweroff = directo('apagado');

export const cowsay: Comando = async (c) => {
  const t = (c.args.length ? c.args.join(' ') : (c.fuente?.todo() ?? '')).trim().replace(/\s+/g, ' ');
  const l: string[] = [];
  for (const p of t.split(' ')) {
    if (l.length && l[l.length - 1].length + 1 + p.length < 40) l[l.length - 1] += ` ${p}`;
    else l.push(p);
  }
  const ancho = Math.max(...l.map((x) => x.length));
  const lado = (i: number) => (l.length === 1 ? '<>' : i === 0 ? '/\\' : i === l.length - 1 ? '\\/' : '||');
  c.escribir(
    ` ${'_'.repeat(ancho + 2)}\n${l.map((x, i) => `${lado(i)[0]} ${x.padEnd(ancho)} ${lado(i)[1]}\n`).join('')} ${'-'.repeat(ancho + 2)}\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||\n`,
  );
  return 0;
};
