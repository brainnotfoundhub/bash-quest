import type { MissionDef } from './types';

/** Las misiones, en orden. Vacío hasta que se escriba la primera. */
export const MISIONES: MissionDef[] = [];

export const NUM_MISIONES = MISIONES.length;

/** La Prueba va en el mapa detrás de la última misión. */
export const NUMERO_PRUEBA = NUM_MISIONES + 1;
