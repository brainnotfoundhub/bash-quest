// Órdenes que existen en un Ubuntu pero no en el simulador, y lo que dice bash cuando no encuentra una.

/** Se aprenden en el curso, más adelante. */
export const FUTURAS = new Set(
  ('sudo su id useradd adduser passwd userdel deluser groupadd groupdel delgroup addgroup usermod gpasswd chmod chown chgrp ps top kill jobs bg fg sleep df du uname logname apt apt-get tar shutdown reboot poweroff ' +
    'ip ifconfig ping traceroute netstat whois nano sh bash source . read export unset set env printenv expr test [ [[ seq true false function local if then else elif fi case esac for while until do done let').split(' '),
);

/** Existen, pero no se ven en el curso. */
export const FUERA = new Set(
  ('vi vim emacs less head tail wc cut tr uniq sed awk tee xargs ln stat diff cmp tree locate which whereis type whatis apropos info alias unalias history hostname uptime free w last finger write mesg wall mail ' +
    'zip unzip gzip gunzip bzip2 ssh scp curl wget lpr lp at crontab nohup killall pkill htop snap dpkg systemctl service mount umount fdisk printf basename dirname realpath readlink exec eval trap wait time pushd popd dirs ' +
    'chsh chfn groups users tty stty reset tput yes factor nl tac rev paste join split shuf od hexdump strings md5sum sha256sum base64 bc dc python3 perl gcc make git install dd sync logout umask ulimit getent visudo xdg-open').split(' '),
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
