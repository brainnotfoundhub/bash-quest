// Códigos de error del motor. El tutor busca su explicación por el código, no por el texto que sale en
// pantalla.

export type CodigoError =
  /** La orden se aprende en una misión posterior. */
  | 'NO_APRENDIDO'
  /** Existe en Linux, pero el simulador no la ofrece. */
  | 'FUERA_DE_AULA'
  | 'NO_IMPLEMENTADO'
  | 'ORDEN_NO_ENCONTRADA'
  | 'SINTAXIS'
  | 'NO_EXISTE'
  | 'YA_EXISTE'
  | 'NO_VACIO'
  | 'ES_CARPETA'
  | 'NO_ES_CARPETA'
  | 'DENEGADO'
  | 'FALTA_ARGUMENTO'
  | 'DEMASIADOS_ARGUMENTOS'
  | 'OPCION_INCORRECTA'
  | 'FALTA_R'
  | 'MISMO_FICHERO'
  | 'DENTRO_DE_SI_MISMO'
  | 'SIN_AYUDA'
  | 'VALOR_INCORRECTO'
  /** `find … -name *.txt` sin comillas. */
  | 'PATRON_SIN_COMILLAS';
