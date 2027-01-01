// Qué órdenes puede usar el alumno en cada momento.

/** Misión en la que se aprende cada orden. Las de misiones sin escribir están en `conocidas.ts`. */
export const MISION_DE_COMANDO: Readonly<Record<string, number>> = {
  ...misiones(1, 'echo date cal whoami clear help man exit'),
  ...misiones(2, 'pwd ls cd'),
  ...misiones(3, 'mkdir rmdir rm'),
  ...misiones(4, 'cat more touch cp mv file'),
  ...misiones(5, 'sort grep find who'),
};

function misiones(n: number, ordenes: string): Record<string, number> {
  return Object.fromEntries(ordenes.split(' ').map((o) => [o, n]));
}

export type EstadoComando = { tipo: 'disponible' } | { tipo: 'noAprendido'; mision: number };

export interface Politica {
  estado(nombre: string): EstadoComando;
}

const misionDe = (nombre: string): number | undefined => (Object.hasOwn(MISION_DE_COMANDO, nombre) ? MISION_DE_COMANDO[nombre] : undefined);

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
