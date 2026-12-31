// Alerta roja: retos cortos que toda la clase resuelve a la vez. Uno por misión; cada uno pide solo
// lo que enseña hasta esa misión y parte de su escenario, así que el profesor puede lanzar los de
// las misiones que ya tenga abiertas. El enunciado dice qué se pide, nunca cómo hacerlo.

import type { IdPersonaje } from '../ui/nave/historia';
import type { ExtraDef } from './missions/types';

export interface AlertaDef extends ExtraDef {
  /** Misión de la que toma el escenario y las órdenes. */
  mision: string;
  /** Duración propuesta; el profesor puede cambiarla al lanzarla. */
  minutos: number;
  quien: IdPersonaje;
  /** Qué está pasando, en una frase: se lee en el aviso y en el proyector. */
  aviso: string;
  /** Qué se practica, para la lista del panel. */
  practica: string;
}

export const ALERTAS: readonly AlertaDef[] = [];
