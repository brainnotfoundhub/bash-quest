// Órdenes que existen en un Ubuntu pero no en el simulador, y lo que dice bash cuando no encuentra una.

import { rutaAbsoluta } from './rutas';
import type { Vfs } from './vfs';

/** Existen, pero no se ven en el curso. */
export const FUERA = new Set(
  ('vi vim emacs less head tail wc cut tr uniq sed awk tee xargs ln stat diff cmp tree locate which whereis type whatis apropos info alias unalias history hostname uptime free w last finger write mesg wall mail ' +
    'zip unzip gzip gunzip bzip2 ssh scp curl wget lpr lp at crontab nohup killall pkill htop snap dpkg systemctl service mount umount fdisk printf basename dirname realpath readlink exec eval trap wait time pushd popd dirs ' +
    'let declare readonly getopts jobs bg fg gpasswd chsh chfn groups users htop tree sl tty stty reset tput yes factor nl tac rev paste join split shuf od hexdump strings md5sum sha256sum base64 bc dc python3 perl gcc make git install dd sync logout umask ulimit getent visudo xdg-open').split(' '),
);

/** Paquete de cada orden que puede salir en «Quizá quiso decir». Solo las versiones vistas en un equipo real. */
const COREUTILS = 'coreutils (9.4-3ubuntu6.2)';
const PAQUETES: Record<string, string> = {
  ...Object.fromEntries(['echo', 'date', 'whoami', 'who', 'ls', 'dir', 'pwd', 'mkdir', 'rmdir', 'rm', 'cat', 'touch', 'cp', 'mv', 'sort'].map((o) => [o, COREUTILS])),
  clear: 'ncurses-bin (6.4+20240113-1ubuntu2.1)',
  more: 'util-linux (2.39.3-9ubuntu6.4)',
  grep: 'grep (3.11-4build1)',
  find: 'findutils (4.9.0-5build1)',
  file: 'file (1:5.45-3build1)',
  man: 'man-db (2.12.0-4build2)',
};

/** Respuestas completas de la captura, con órdenes que el alumno no conoce. */
const REALES: Record<string, [string, string][]> = {
  Date: [['late', 'late (0.1.0-14)'], ['date', COREUTILS], ['kate', 'kate (4:23.08.4-0ubuntu1)']],
  hola: [['lola', 'lola (1.6-1)'], ['cola', 'git-cola (4.3.2-1)']],
  Paz: [['zaz', 'zaz (1.0.1-1)']],
  chdir: [['cdir', 'cdtool (2.1.8-release-8)'], ['hdir', 'hfsutils (3.2.6-15build2)']],
};

/** ¿Se diferencian en una letra (de más, de menos, cambiada o dos vecinas del revés)? */
export function casiIgual(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i);
  const y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

export function mensajeNoEncontrada(orden: string): string {
  const parecidas = REALES[orden] ?? (orden.length > 2 ? Object.entries(PAQUETES).filter(([o]) => casiIgual(orden, o)) : []);
  if (!parecidas.length) return `${orden}: no se encontró la orden`;
  return [
    `Orden «${orden}» no encontrada. Quizá quiso decir:`,
    ...parecidas.map(([o, paquete]) => `  la orden «${o}» del paquete deb «${paquete}»`),
    'Pruebe con: sudo apt install <nombre del paquete deb>',
  ].join('\n');
}

/** Programas que no vienen con el sistema: paquete, versión, tamaño de la descarga y espacio que ocupa. */
export const PAQUETES_APT: Record<string, { version: string; baja: string; ocupa: string; ordenes: string[] }> = {
  traceroute: { version: '1:2.1.5-1', baja: '46,2 kB', ocupa: '153 kB', ordenes: ['traceroute'] },
  whois: { version: '5.5.22', baja: '51,7 kB', ocupa: '279 kB', ordenes: ['whois'] },
  'net-tools': { version: '2.10-0.1ubuntu4', baja: '204 kB', ocupa: '811 kB', ordenes: ['ifconfig', 'netstat'] },
  ncal: { version: '12.1.8', baja: '20,1 kB', ocupa: '82,9 kB', ordenes: ['cal'] },
  nano: { version: '7.2-2build1', baja: '282 kB', ocupa: '856 kB', ordenes: ['nano'] },
  cowsay: { version: '3.03+dfsg2-8', baja: '18,5 kB', ocupa: '93,2 kB', ordenes: ['cowsay'] },
};
const DE_SERIE = ['traceroute', 'whois', 'net-tools', 'ncal', 'nano'];
const INSTALADOS = rutaAbsoluta('/var/lib/dpkg/instalados');

/** Paquetes instalados. El escenario puede poner los suyos en /var/lib/dpkg/instalados, uno por línea. */
export function instalados(vfs: Vfs): string[] {
  const f = vfs.leerFichero(INSTALADOS);
  return f.ok ? f.valor.split('\n').filter(Boolean) : DE_SERIE;
}

export function instalar(vfs: Vfs, paquetes: string[]): void {
  const lista = [...new Set([...instalados(vfs), ...paquetes])];
  vfs.crearCarpeta({ partes: INSTALADOS.partes.slice(0, -1) });
  vfs.escribirFichero(INSTALADOS, lista.map((p) => `${p}\n`).join(''));
}

export function desinstalar(vfs: Vfs, paquetes: string[]): void {
  const lista = instalados(vfs).filter((p) => !paquetes.includes(p));
  vfs.crearCarpeta({ partes: INSTALADOS.partes.slice(0, -1) });
  vfs.escribirFichero(INSTALADOS, lista.map((p) => `${p}\n`).join(''));
}

/** Lo que dice bash si el programa existe pero no está instalado; `null` si no es el caso. */
export function paqueteQueFalta(vfs: Vfs, orden: string): string | null {
  const paquete = Object.keys(PAQUETES_APT).find((p) => PAQUETES_APT[p].ordenes.includes(orden));
  if (!paquete || instalados(vfs).includes(paquete)) return null;
  const otro = orden === 'traceroute' ? `sudo apt install inetutils-traceroute  # version 2:2.5-3ubuntu4.2, or\nsudo apt install traceroute            # version ${PAQUETES_APT.traceroute.version}` : `sudo apt install ${paquete}`;
  return `No se ha encontrado la orden «${orden}», pero se puede instalar con:\n${otro}`;
}
