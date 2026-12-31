// Códigos de error del motor. El tutor busca su explicación por el código, no por el texto que sale en
// pantalla. Aquí solo están los avisos del simulador: los errores de Linux se añaden con cada orden.

export type CodigoError =
  /** La orden se aprende en una misión posterior. */
  | 'NO_APRENDIDO'
  /** Existe en Linux, pero el simulador no la ofrece. */
  | 'FUERA_DE_AULA'
  | 'NO_IMPLEMENTADO';
