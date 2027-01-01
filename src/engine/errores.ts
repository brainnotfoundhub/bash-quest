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
  | 'PATRON_SIN_COMILLAS'
  /** Un script sin permiso de ejecución. */
  | 'SIN_X'
  /** La primera línea del script (`#!`) no sirve. */
  | 'INTERPRETE'
  /** Hay que ser root. */
  | 'HACE_FALTA_ROOT'
  | 'CLAVE_INCORRECTA'
  | 'NO_EXISTE_USUARIO'
  | 'NO_EXISTE_GRUPO'
  | 'USUARIO_REPETIDO'
  | 'NO_EXISTE_PROCESO'
  | 'NO_EXISTE_PAQUETE'
  | 'SIN_RED'
  /** Un equipo, un dominio o una tarjeta de red. */
  | 'NO_EXISTE_EQUIPO'
  /** `$(( ))`, `expr`… */
  | 'CUENTA'
  /** `[ ]` y `test`. */
  | 'CONDICION'
  | 'BUCLE_SIN_FIN';
