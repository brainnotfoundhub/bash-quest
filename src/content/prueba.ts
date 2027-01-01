// La Prueba final: tareas en 5 niveles, cada una con su propio escenario. Vacía hasta que se escriba.

import { SISTEMA } from './missions/sistema';
import type { TareaPrueba, VfsSeed } from './missions/types';

export const NIVELES_PRUEBA = ['Nivel 1', 'Nivel 2', 'Nivel 3', 'Nivel 4', 'Nivel 5'] as const;

/** Escenario común: cada tarea le añade lo suyo. */
export const BASE_PRUEBA: VfsSeed = SISTEMA;

export const TAREAS_PRUEBA: readonly TareaPrueba[] = [];
