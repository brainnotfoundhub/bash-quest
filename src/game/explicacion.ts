// El Tutor adapta la explicación de un error a lo que el alumno ya ha visto: nunca nombra órdenes ni
// conceptos de misiones posteriores. Los casos se añaden aquí con cada código de error del motor.

import type { CodigoError } from '../engine';
import { EXPLICACIONES, type Explicacion } from './tutor';

export interface ContextoError {
  /** Lo que escribió el alumno. */
  linea: string;
  /** Número de la misión en curso. */
  mision: number;
}

/** Explicación del Tutor para un error, ajustada a la misión en curso. */
export function explicarError(codigo: CodigoError, _ctx: ContextoError): Explicacion {
  return EXPLICACIONES[codigo];
}
