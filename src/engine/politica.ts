// Qué órdenes puede usar el alumno en cada momento.

/** Misión en la que se aprende cada orden. También las palabras de bash (`if`, `for`…) y `=` para las variables. */
export const MISION_DE_COMANDO: Readonly<Record<string, number>> = {
  ...misiones(1, 'echo date cal whoami clear help man exit'),
  ...misiones(2, 'pwd ls cd'),
  ...misiones(3, 'mkdir rmdir rm'),
  ...misiones(4, 'cat more touch cp mv file'),
  ...misiones(5, 'sort grep find who'),
  ...misiones(6, 'sudo su id'),
  ...misiones(7, 'useradd adduser passwd userdel groupadd groupdel delgroup usermod'),
  ...misiones(8, 'chmod'),
  ...misiones(9, 'chown chgrp'),
  ...misiones(10, 'ps top kill sleep'),
  ...misiones(11, 'df du uname logname apt-get tar shutdown reboot'),
  ...misiones(12, 'ip ifconfig ping traceroute netstat whois'),
  ...misiones(13, 'nano bash sh source'),
  ...misiones(14, '= read'),
  ...misiones(15, 'expr'),
  ...misiones(16, 'test [ true false if case'),
  ...misiones(17, 'for seq while'),
  ...misiones(18, 'function'),
};

function misiones(n: number, ordenes: string): Record<string, number> {
  return Object.fromEntries(ordenes.split(' ').map((o) => [o, n]));
}

export type EstadoComando = { tipo: 'disponible' } | { tipo: 'noAprendido'; mision: number };

export interface Politica {
  estado(nombre: string): EstadoComando;
}

/** Órdenes que hacen lo mismo que otra: se aprenden con ella. */
const COMO: Record<string, string> = { '.': 'source', addgroup: 'groupadd', deluser: 'userdel', apt: 'apt-get', poweroff: 'shutdown', export: '=', unset: '=', env: '=', set: '=', shift: '=', printenv: '=', local: 'function', return: 'function', break: 'for', continue: 'for' };

const misionDe = (escrito: string): number | undefined => {
  const nombre = Object.hasOwn(COMO, escrito) ? COMO[escrito] : escrito;
  return Object.hasOwn(MISION_DE_COMANDO, nombre) ? MISION_DE_COMANDO[nombre] : undefined;
};

/** Sin restricciones (Laboratorio libre, La Prueba y pruebas automáticas). */
export const POLITICA_LIBRE: Politica = { estado: () => ({ tipo: 'disponible' }) };

/** En una misión: las órdenes de esa misión y de las anteriores. */
export function politicaDeMision(numero: number): Politica {
  return {
    estado(nombre) {
      const m = misionDe(nombre);
      return m !== undefined && m > numero ? { tipo: 'noAprendido', mision: m } : { tipo: 'disponible' };
    },
  };
}

/** Laboratorio: las órdenes de la misión 1 y las de las misiones completadas. */
export function politicaDeLaboratorio(completadas: readonly number[]): Politica {
  const hechas = new Set(completadas);
  return {
    estado(nombre) {
      const m = misionDe(nombre);
      return m === undefined || m === 1 || hechas.has(m) ? { tipo: 'disponible' } : { tipo: 'noAprendido', mision: m };
    },
  };
}
