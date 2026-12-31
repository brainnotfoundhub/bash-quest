import { t01 } from './t01';
import { t02 } from './t02';
import { t03 } from './t03';
import { t04 } from './t04';
import { t05 } from './t05';
import type { Transparencias } from './tipos';

export type { Bloque, Diapo, Pieza, Tarjeta, Transparencias } from './tipos';

/** Una presentación por misión, en orden. */
export const TRANSPARENCIAS: readonly Transparencias[] = [t01, t02, t03, t04, t05];
