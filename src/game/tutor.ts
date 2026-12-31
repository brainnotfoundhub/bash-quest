// Explicaciones del Tutor para cada error. Tono: breve, amable, en segunda persona y sin culpar. El
// terminal siempre muestra el error real del sistema; esto sale aparte, en el panel.

import type { CodigoError } from '../engine';

export interface Explicacion {
  titulo: string;
  explicacion: string;
}

export const EXPLICACIONES: Record<CodigoError, Explicacion> = {
  NO_APRENDIDO: {
    titulo: 'Todavía no',
    explicacion: 'Eso llegará en una misión más adelante. De momento resuelve el reto con lo que ya has visto.',
  },
  FUERA_DE_AULA: {
    titulo: 'No está en el simulador',
    explicacion: 'Existe en Linux, pero este simulador no lo ofrece y no te hace falta para el reto. No has escrito nada mal.',
  },
  NO_IMPLEMENTADO: {
    titulo: 'Aún no está',
    explicacion: 'Esta parte del simulador todavía no está hecha. Avisa al profesor.',
  },
  ORDEN_NO_ENCONTRADA: {
    titulo: 'Esa orden no existe',
    explicacion: 'Bash busca una orden con el nombre de la primera palabra. Revisa las letras, las mayúsculas y que haya un espacio detrás.',
  },
  SINTAXIS: {
    titulo: 'Falta algo en la línea',
    explicacion: 'A los signos `;`, `|`, `>` o `<` les falta algo: una orden delante o detrás, o el nombre de un fichero.',
  },
  NO_EXISTE: {
    titulo: 'Ahí no hay nada con ese nombre',
    explicacion: 'Mira con `ls` cómo se llama exactamente. Recuerda que las mayúsculas cuentan y que una ruta sin `/` delante empieza donde estás.',
  },
  YA_EXISTE: { titulo: 'Ya existe', explicacion: 'Hay un fichero o un directorio con ese nombre. No se ha cambiado nada.' },
  NO_VACIO: { titulo: 'No está vacío', explicacion: '`rmdir` solo borra directorios vacíos. Para borrar uno con todo lo que tiene dentro está `rm -r`.' },
  ES_CARPETA: { titulo: 'Es un directorio', explicacion: 'Esa orden trabaja con ficheros, y le has dado un directorio.' },
  NO_ES_CARPETA: { titulo: 'No es un directorio', explicacion: 'Has usado el nombre de un fichero donde hacía falta un directorio. Con `ls`, los directorios salen en azul.' },
  DENEGADO: { titulo: 'No tienes permiso', explicacion: 'Eso no es tuyo: es del sistema o de otro usuario. Lo que hay en tu carpeta personal, `/home/neo`, sí puedes cambiarlo.' },
  FALTA_ARGUMENTO: { titulo: 'Falta un dato', explicacion: 'La orden está bien, pero no le has dicho sobre qué trabajar. Añade detrás lo que falta.' },
  DEMASIADOS_ARGUMENTOS: { titulo: 'Sobran datos', explicacion: 'Le has dado más palabras de las que espera. Si es un nombre con espacios, escríbelo entre comillas.' },
  OPCION_INCORRECTA: { titulo: 'Esa opción no existe', explicacion: 'Lo que va detrás del guion no es una opción de esta orden. Con `--help` puedes ver cuáles tiene.' },
  FALTA_R: { titulo: 'Es un directorio', explicacion: 'Para trabajar con un directorio y todo lo que tiene dentro, la orden necesita la opción `-r`.' },
  MISMO_FICHERO: { titulo: 'Origen y destino son el mismo', explicacion: 'Has puesto el mismo fichero dos veces. Cambia el destino.' },
  DENTRO_DE_SI_MISMO: { titulo: 'No cabe dentro de sí mismo', explicacion: 'El destino está dentro del directorio que quieres copiar o mover. Elige otro sitio.' },
  SIN_AYUDA: { titulo: 'Sin ayuda con ese nombre', explicacion: '`help` solo conoce las órdenes que van dentro de bash. Para las demás, prueba con `--help` detrás de la orden o con `man`.' },
  VALOR_INCORRECTO: { titulo: 'Ese valor no vale', explicacion: 'La orden existe, pero no entiende el dato que le has dado. Lee el mensaje: dice cuál es.' },
  PATRON_SIN_COMILLAS: { titulo: 'Faltan las comillas', explicacion: 'Bash ha cambiado el comodín por los nombres de los ficheros antes de lanzar `find`. Escríbelo entre comillas, como `"*.txt"`.' },
  SIN_X: { titulo: 'Le falta la x', explicacion: 'El fichero existe, pero no tiene permiso de ejecución. Se lo das con `chmod +x` y su nombre.' },
  INTERPRETE: { titulo: 'La primera línea no sirve', explicacion: 'La línea que empieza por `#!` dice qué programa ejecuta el script. Tiene que ser `#!/bin/bash`, tal cual.' },
  HACE_FALTA_ROOT: { titulo: 'Hay que ser root', explicacion: 'Eso solo puede hacerlo el administrador. Escribe `sudo` delante de la orden.' },
  CLAVE_INCORRECTA: { titulo: 'La contraseña no es esa', explicacion: 'Mientras la escribes no se ve nada, ni asteriscos. Escríbela despacio y pulsa Intro.' },
  NO_EXISTE_USUARIO: { titulo: 'Ese usuario no existe', explicacion: 'Mira en `/etc/passwd` cómo se llama. Las mayúsculas cuentan.' },
  NO_EXISTE_GRUPO: { titulo: 'Ese grupo no existe', explicacion: 'Los grupos están en `/etc/group`. Revisa cómo está escrito o créalo antes.' },
  USUARIO_REPETIDO: { titulo: 'Ese nombre ya está cogido', explicacion: 'Ya hay un usuario o un grupo con ese nombre o ese número. No se ha cambiado nada.' },
  NO_EXISTE_PROCESO: { titulo: 'Ese proceso no está', explicacion: 'No hay ningún proceso con ese número. Puede que ya haya terminado: búscalo otra vez con `ps`.' },
  NO_EXISTE_PAQUETE: { titulo: 'No hay un paquete con ese nombre', explicacion: 'Revisa cómo está escrito. Los nombres de los paquetes van en minúsculas.' },
  SIN_RED: { titulo: 'No hay conexión', explicacion: 'La tarjeta de red está apagada. Mira cómo está con `ip address` y enciéndela con `ifconfig` y `up`.' },
  NO_EXISTE_EQUIPO: { titulo: 'Ese nombre no está en la red', explicacion: 'No hay ningún equipo, dominio o tarjeta con ese nombre. Revisa cómo está escrito.' },
  CUENTA: { titulo: 'La cuenta no sale', explicacion: 'Bash solo suma números enteros y no puede dividir entre cero. Con `expr`, cada número y cada signo van separados por espacios, y la multiplicación se escribe `\\*`.' },
  CONDICION: { titulo: 'La condición está mal escrita', explicacion: 'Dentro de los corchetes va un espacio después de `[` y otro antes de `]`. Si una variable puede estar vacía, ponla entre comillas.' },
  BUCLE_SIN_FIN: { titulo: 'No terminaba nunca', explicacion: 'La condición del bucle se cumple siempre. Revisa que algo cambie en cada vuelta. En un equipo real lo pararías con Ctrl+C.' },
};
