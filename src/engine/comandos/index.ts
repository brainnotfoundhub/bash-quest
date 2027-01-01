import type { Comando } from './comun';
import { cp, mkdir, mv, rm, rmdir, touch } from './ficheros';
import { listar } from './ls';
import { cal, clear, date, echo, help, man, who, whoami } from './sistema';
import { cat, file, find, grep, more, sort } from './texto';

/** Órdenes que son programas. `cd`, `pwd` y `exit` están en el shell, porque cambian su estado. */
export const COMANDOS_MOTOR: Readonly<Record<string, Comando>> = {
  cal,
  cat,
  clear,
  cp,
  date,
  dir: listar,
  echo,
  file,
  find,
  grep,
  help,
  ls: listar,
  man,
  mkdir,
  more,
  mv,
  rm,
  rmdir,
  sort,
  touch,
  who,
  whoami,
};

/** Las que lleva bash dentro. */
export const INTERNAS = new Set(['cd', 'pwd', 'exit', 'echo', 'help']);
