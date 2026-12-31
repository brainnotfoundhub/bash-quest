import { expr, seq } from './calculo';
import type { Comando } from './comun';
import { addgroup, adduser, delgroup, groupadd, groupdel, id, passwd, useradd, userdel, usermod } from './cuentas';
import { aptGet, cowsay, df, du, logname, poweroff, ps, reboot, shutdown, sleep, tar, top, uname } from './equipo';
import { cp, mkdir, mv, rm, rmdir, touch } from './ficheros';
import { listar } from './ls';
import { chgrp, chmod, chown } from './permisos';
import { ifconfig, ip, netstat, ping, traceroute, whois } from './red';
import { cal, clear, date, echo, help, man, who, whoami } from './sistema';
import { cat, file, find, grep, more, sort } from './texto';

/** Órdenes que no cambian el estado del bash. Las que sí (`cd`, `read`, `sudo`…) están en `internas.ts`. */
export const COMANDOS_MOTOR: Readonly<Record<string, Comando>> = {
  addgroup,
  adduser,
  apt: aptGet,
  'apt-get': aptGet,
  cal,
  cat,
  chgrp,
  chmod,
  chown,
  clear,
  cowsay,
  cp,
  date,
  delgroup,
  deluser: delgroup,
  df,
  dir: listar,
  du,
  echo,
  expr,
  file,
  find,
  grep,
  groupadd,
  groupdel,
  help,
  id,
  ifconfig,
  ip,
  logname,
  ls: listar,
  man,
  mkdir,
  more,
  mv,
  netstat,
  passwd,
  ping,
  poweroff,
  ps,
  reboot,
  rm,
  rmdir,
  seq,
  shutdown,
  sleep,
  sort,
  tar,
  top,
  touch,
  traceroute,
  uname,
  useradd,
  userdel,
  usermod,
  who,
  whoami,
  whois,
};

/** Las que lleva bash dentro. */
export const INTERNAS = new Set('cd pwd exit echo help source . read test [ true false : export unset set local return break continue shift kill'.split(' '));
/** De esas, las que no existen también como programa: `sudo cd` no las encuentra. */
export const SOLO_INTERNAS = new Set('cd exit help source . read : export unset set local return break continue shift'.split(' '));
