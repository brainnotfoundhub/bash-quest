// Chuleta de comandos: lo que se aprende en cada misión, explicado en corto.
// `cubre` enlaza cada ficha con las entradas de `comandosNuevos` de las misiones (lo comprueba un test).

export interface OpcionComando {
  /** Cómo se escribe: La opción tal cual */
  o: string;
  d: string;
  /** Solo si se aprende en una misión posterior a la del comando. */
  mision?: number;
}

export interface FichaComando {
  id: string;
  /** Lo que se ve como título: La orden o el símbolo */
  nombre: string;
  /** Otros nombres que hacen lo mismo. */
  alias?: string[];
  mision: number;
  resumen: string;
  /** Para qué sirve en la vida real: cuándo lo usarías. */
  paraQue: string;
  sintaxis: string[];
  opciones?: OpcionComando[];
  ejemplos?: [orden: string, explicacion: string][];
  /** Entradas de `comandosNuevos` que explica esta ficha. */
  cubre: string[];
}

export const COMANDOS: readonly FichaComando[] = [];
