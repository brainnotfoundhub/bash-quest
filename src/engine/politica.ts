// Qué órdenes puede usar el alumno en cada momento.

/** Misión en la que se aprende cada orden. Se rellena con las misiones. */
export const MISION_DE_COMANDO: Readonly<Record<string, number>> = {};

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
