import { type Transparencias, consola, dos, nota, piezas, pregunta, rotulo, tarjetas } from './tipos';

export const t05: Transparencias = {
  mision: 5,
  objetivo: 'Hoy aprendéis a guardar resultados, conectar órdenes y buscar cualquier cosa.',
  notasPortada: 'Pregunta para empezar: ¿cómo encontraríais **un nombre** en un fichero de **dos millones de líneas**?',
  diapos: [
    {
      titulo: 'Guardar la salida',
      cuerpo: [
        consola('neo@nave:~/Registros$ echo uno > f.txt', 'neo@nave:~/Registros$ echo dos >> f.txt', 'neo@nave:~/Registros$ cat f.txt', 'uno', 'dos', 'neo@nave:~/Registros$ echo tres > f.txt', 'neo@nave:~/Registros$ cat f.txt', 'tres'),
        nota('**Dos flechas añaden. Una borra** lo que había.'),
      ],
      notas: 'Antes del último clic, pregunta **qué queda** en el fichero. La mitad dirá «uno, dos, tres».\n\nEn la pizarra: `>` de cero, `>>` a continuación.',
    },
    {
      titulo: 'Ordenar y buscar',
      cuerpo: [
        dos(
          rotulo('sort: ordena líneas', consola('$ sort tripulacion.txt', 'Apoc', 'Cypher', 'Morfeo', '…')),
          rotulo('grep: solo las que lo contienen', consola('$ grep error avisos.txt', 'error de lectura', '$ grep -i error avisos.txt', 'Error en el puesto 3', 'error de lectura', 'ERROR: sin respuesta')),
        ),
        nota('Ninguna de las dos cambia el fichero original.'),
      ],
      notas: '`grep` distingue mayúsculas; con `-i`, no.\n\nEn `grep` va **primero lo que buscas** y después dónde. Es justo al revés de lo que pide el cuerpo.',
    },
    {
      titulo: 'La tubería',
      cuerpo: [
        piezas(['grep Mouse registro.txt', 'orden', 'Saca las de Mouse'], ['|', 'opcion', 'Las pasa', 'AltGr + 1'], ['grep error', 'orden', 'Deja las de error']),
        consola('neo@nave:~/Registros$ grep Mouse registro.txt | grep error | sort', '…', '30/12 22:31 puesto3 Mouse error de clave'),
      ],
      notas: 'Haz de tubería con tres alumnos: uno dicta nombres, otro deja pasar solo los que empiezan por M y el tercero los ordena.\n\nLa idea que hay que llevarse: **órdenes pequeñas que se combinan**.',
    },
    {
      titulo: 'Leer del teclado o de un fichero',
      cuerpo: [
        tarjetas(['cat > nota.txt', 'Escribir a mano', 'Se termina con Ctrl+D'], ['sort < lista.txt', 'Leer de un fichero', 'En vez del teclado'], ['who | sort', 'Quién está conectado', 'Ordenado por nombre']),
        pregunta('¿Qué diferencia hay entre Ctrl+D y Ctrl+C?', 'Ctrl+D dice «ya no hay más texto». Ctrl+C corta la orden.'),
      ],
      notas: 'Demostración: `cat > nota.txt`, dos líneas y **Ctrl+D**. Si alguien se queda «colgado», casi siempre es porque la orden está **esperando el teclado**.',
    },
    {
      titulo: 'find: dónde está',
      cuerpo: [
        consola('neo@nave:~/Registros$ find ../Archivo -name "*.txt"', '../Archivo/2025/senal.txt', '../Archivo/indice.txt', 'neo@nave:~/Registros$ find ../Archivo -iname senal.txt', '../Archivo/2025/senal.txt', '../Archivo/2026/Copias/Senal.TXT'),
        nota('`grep` busca **dentro** de los ficheros. `find` busca **los ficheros**.'),
      ],
      notas: 'Primero **dónde** y después **qué**. El comodín, siempre entre comillas.\n\nPregunta: ¿cuál usaríais para «no sé en qué carpeta guardé el trabajo»? ¿Y para «en qué línea sale mi nombre»?',
    },
  ],
  ordenes: {
    '>': 'Guarda la salida (borra lo anterior)',
    '>>': 'Añade la salida al final',
    'cat >': 'Escribe un fichero desde el teclado',
    sort: 'Ordena líneas',
    '<': 'Lee de un fichero',
    grep: 'Líneas que contienen un texto',
    'grep -i': 'Sin distinguir mayúsculas',
    '|': 'La salida de una, a la entrada de otra',
    who: 'Quién está conectado',
    find: 'Busca ficheros por su nombre',
  },
  repaso: [
    ['Queréis guardar en lista.txt lo que hay aquí', 'ls > lista.txt'],
    ['Queréis añadir «Fin» a lista.txt', 'echo Fin >> lista.txt'],
    ['Queréis las líneas de notas.txt con la palabra examen', 'grep examen notas.txt'],
    ['Queréis saber quién está conectado, por orden', 'who | sort'],
    ['Queréis encontrar todos los .jpg de vuestra carpeta personal', 'find ~ -name "*.jpg"'],
  ],
};
