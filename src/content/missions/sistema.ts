// El Linux de la nave: lo que hay fuera de la carpeta personal, igual en todas las misiones.

import { cifrar } from '../../engine/cuentas';
import type { VfsSeed } from './types';

const FECHA = '08/01/2026 09:09';
/** Fichero de texto con una línea por argumento. */
export const texto = (...lineas: string[]): string => lineas.map((l) => `${l}\n`).join('');
const viejo = (...lineas: string[]) => ({ contenido: texto(...lineas), mtime: FECHA });
const programa = { contenido: '\x7fELF', mtime: FECHA };
const programas = (nombres: string) => Object.fromEntries(nombres.split(' ').map((n) => [n, programa]));

/** Las treinta cuentas que trae el sistema. */
const DE_SISTEMA = `root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
bin:x:2:2:bin:/bin:/usr/sbin/nologin
sys:x:3:3:sys:/dev:/usr/sbin/nologin
sync:x:4:65534:sync:/bin:/bin/sync
games:x:5:60:games:/usr/games:/usr/sbin/nologin
man:x:6:12:man:/var/cache/man:/usr/sbin/nologin
lp:x:7:7:lp:/var/spool/lpd:/usr/sbin/nologin
mail:x:8:8:mail:/var/mail:/usr/sbin/nologin
news:x:9:9:news:/var/spool/news:/usr/sbin/nologin
uucp:x:10:10:uucp:/var/spool/uucp:/usr/sbin/nologin
proxy:x:13:13:proxy:/bin:/usr/sbin/nologin
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
backup:x:34:34:backup:/var/backups:/usr/sbin/nologin
list:x:38:38:Mailing List Manager:/var/list:/usr/sbin/nologin
irc:x:39:39:ircd:/run/ircd:/usr/sbin/nologin
_apt:x:42:65534::/nonexistent:/usr/sbin/nologin
nobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin
systemd-network:x:998:998:systemd Network Management:/:/usr/sbin/nologin
systemd-timesync:x:996:996:systemd Time Synchronization:/:/usr/sbin/nologin
dhcpcd:x:100:65534:DHCP Client Daemon,,,:/usr/lib/dhcpcd:/bin/false
messagebus:x:101:101::/nonexistent:/usr/sbin/nologin
syslog:x:102:102::/nonexistent:/usr/sbin/nologin
systemd-resolve:x:991:991:systemd Resolver:/:/usr/sbin/nologin
uuidd:x:103:103::/run/uuidd:/usr/sbin/nologin
tss:x:104:104:TPM software stack,,,:/var/lib/tpm:/bin/false
sshd:x:105:65534::/run/sshd:/usr/sbin/nologin
pollinate:x:106:1::/var/cache/pollinate:/bin/false
tcpdump:x:107:108::/nonexistent:/usr/sbin/nologin
polkitd:x:990:990:User for polkitd:/:/usr/sbin/nologin`.split('\n');
const GRUPOS_SISTEMA =
  'root:0 daemon:1 bin:2 sys:3 adm:4 tty:5 disk:6 lp:7 mail:8 news:9 uucp:10 man:12 proxy:13 kmem:15 dialout:20 cdrom:24 sudo:27 dip:30 www-data:33 backup:34 operator:37 list:38 irc:39 src:40 shadow:42 utmp:43 video:44 plugdev:46 staff:50 games:60 users:100 nogroup:65534 systemd-journal:999 systemd-network:998 systemd-timesync:996 messagebus:101 syslog:102 systemd-resolve:991 uuidd:103 tss:104 tcpdump:108 polkitd:990'.split(' ');

/** La contraseña de Neo en el juego. */
export const CLAVE_NEO = 'conejo';

interface Persona {
  uid: number;
  /** Grupos además del suyo. */
  grupos?: string[];
  clave?: string;
  casa?: string;
  shell?: string;
}

/**
 * Los cuatro ficheros de cuentas (/etc/passwd, group, shadow y gshadow) con las del sistema, murci, Neo y las que
 * se añadan. `grupos`: grupos sin usuario propio, con su número.
 */
export function cuentas(personas: Record<string, Persona> = {}, grupos: Record<string, number> = {}): VfsSeed {
  const todas: Record<string, Persona> = { murci: { uid: 1000 }, neo: { uid: 1001, grupos: ['adm', 'sudo', 'users'], clave: CLAVE_NEO }, ...personas };
  const p = Object.entries(todas).sort((a, b) => a[1].uid - b[1].uid);
  const en = (g: string) => p.filter(([, x]) => x.grupos?.includes(g)).map(([n]) => n).join(',');
  const deSistema = DE_SISTEMA.map((l) => l.split(':')[0]);
  const g: [string, number][] = [
    ...GRUPOS_SISTEMA.map((x) => x.split(':')).map(([n, id]): [string, number] => [n, +id]),
    ...[...p.map(([n, x]): [string, number] => [n, x.uid]), ...Object.entries(grupos)].sort((a, b) => a[1] - b[1]),
  ];
  return {
    passwd: viejo(...DE_SISTEMA, ...p.map(([n, x]) => `${n}:x:${x.uid}:${x.uid}:${n === 'neo' ? 'Neo,,,' : n === 'murci' ? '' : ',,,'}:${x.casa ?? `/home/${n}`}:${x.shell ?? '/bin/bash'}`)),
    group: viejo(...g.map(([n, id]) => `${n}:x:${id}:${n === 'adm' ? ['syslog', en(n)].filter(Boolean).join(',') : en(n)}`)),
    shadow: viejo(...deSistema.map((n) => `${n}:*:20461:0:99999:7:::`), ...p.map(([n, x]) => `${n}:${x.clave ? cifrar(x.clave, `${n}Nave7sal`) : '!'}:20461:0:99999:7:::`)),
    gshadow: viejo(...g.map(([n]) => `${n}:${deSistema.includes(n) || GRUPOS_SISTEMA.some((x) => x.startsWith(`${n}:`)) ? '*' : '!'}::${n === 'adm' ? ['syslog', en(n)].filter(Boolean).join(',') : en(n)}`)),
  };
}

/** Una carpeta con dueño o permisos distintos de los normales. */
export const carpeta = (de: { modo?: number; dueno?: string; grupo?: string }, hijos: VfsSeed = {}): VfsSeed => ({ '.': { contenido: '', ...de }, ...hijos });

/** Neo ha escrito su contraseña hace poco: `sudo` no la vuelve a pedir. */
export const RUN_CON_SUDO: VfsSeed = { sudo: { ts: { neo: { contenido: '', dueno: 'root', modo: 0o600 } } } };

export const SISTEMA: VfsSeed = {
  bin: programas(
    'apt apt-get bash cal cat chgrp chmod chown clear cp date df du echo expr false file find grep id ifconfig ip kill ls man mkdir more mv nano netstat passwd ping ps pwd rm rmdir seq sh sleep sort su sudo tar test top touch traceroute true uname who whoami whois',
  ),
  boot: { grub: {} },
  dev: {},
  etc: {
    apt: {},
    hostname: viejo('nave'),
    hosts: viejo('127.0.0.1 localhost', '127.0.1.1 nave'),
    'os-release': viejo('PRETTY_NAME="Ubuntu 24.04 LTS"', 'NAME="Ubuntu"', 'VERSION_ID="24.04"'),
    ...cuentas(),
    shells: viejo('# /etc/shells: valid login shells', '/bin/sh', '/usr/bin/sh', '/bin/bash', '/usr/bin/bash', '/bin/rbash', '/usr/bin/rbash', '/usr/bin/dash'),
    ssh: {},
  },
  home: { neo: {} },
  lib: {},
  media: {},
  mnt: {},
  opt: {},
  proc: {},
  root: {},
  run: {},
  sbin: programas('addgroup adduser delgroup deluser groupadd groupdel reboot shutdown useradd userdel usermod'),
  srv: {},
  sys: {},
  tmp: {},
  usr: { bin: {}, lib: {}, share: { doc: {} } },
  var: { log: {}, mail: {} },
};

/** Lo mismo que `conCasa`, con más gente en el equipo y la carpeta personal de cada uno. */
export function conGente(neo: VfsSeed, personas: Record<string, Persona>, grupos: Record<string, number> = {}, resto: { home?: VfsSeed; etc?: VfsSeed; run?: VfsSeed; [n: string]: VfsSeed | undefined } = {}): VfsSeed {
  const { home, etc, run, ...otros } = resto;
  const casas = Object.fromEntries(Object.keys(personas).map((n) => [n, {}]));
  return {
    ...SISTEMA,
    ...(otros as VfsSeed),
    etc: { ...(SISTEMA.etc as VfsSeed), ...cuentas(personas, grupos), ...etc },
    home: { murci: {}, ...casas, ...home, neo },
    run: { ...RUN_CON_SUDO, ...run },
  };
}

/** El sistema con lo que cada misión pone en la carpeta de Neo. */
export const conCasa = (neo: VfsSeed, resto: VfsSeed = {}): VfsSeed => ({ ...SISTEMA, home: { neo }, ...resto });
