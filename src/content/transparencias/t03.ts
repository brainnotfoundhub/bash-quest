import { type Transparencias, consola, nota, pregunta, tarjetas } from './tipos';

export const t03: Transparencias = {
  mision: 3,
  objetivo: 'Hoy aprendéis a crear y borrar directorios.',
  notasPortada: 'Pregunta para empezar: ¿cuántos clics cuesta crear **doce carpetas**, una por mes? Hoy lo haréis **con una línea**.',
  diapos: [
    {
      titulo: 'mkdir: crear directorios',
      cuerpo: [
        consola('neo@nave:~/Taller$ mkdir refugio', 'neo@nave:~/Taller$ mkdir a b c', 'neo@nave:~/Taller$ ls', 'a  b  c  refugio', 'neo@nave:~/Taller$ mkdir a', 'mkdir: no se puede crear el directorio «a»: El archivo ya existe'),
        nota('Si no hay mensaje, es que **ha funcionado**.'),
      ],
      notas: 'Es el `md` de CMD, con el nombre largo.\n\nPregunta: ¿qué crea `mkdir Sala de mapas`? **Tres directorios**. Para uno solo, comillas.',
    },
    {
      titulo: 'Uno dentro de otro',
      cuerpo: [
        consola('neo@nave:~/Taller$ mkdir base/sala', 'mkdir: no se puede crear el directorio «base/sala»: No existe el archivo o el directorio', 'neo@nave:~/Taller$ mkdir -p base/sala'),
        nota('`-p` viene de *parents*: crea también los **padres** que falten.'),
      ],
      notas: 'En CMD, `md` lo hace solo. Aquí hay que **pedirlo**.\n\nPregunta antes del segundo clic: ¿qué directorio es el que **no existe**?',
    },
    {
      titulo: 'Verlo todo: ls -R',
      cuerpo: [
        consola('neo@nave:~/Taller$ ls -R base', 'base:', 'sala', '', 'base/sala:', 'armario', '', 'base/sala/armario:'),
        pregunta('¿Qué hay en armario?', 'Nada: su bloque está vacío.'),
      ],
      antes: ['mkdir -p base/sala/armario'],
      notas: 'Cada bloque empieza por una **ruta y dos puntos**. Leedlo de arriba abajo.\n\nLa R es **mayúscula**. En minúscula es otra opción.',
    },
    {
      titulo: 'Borrar: con red y sin red',
      cuerpo: [
        consola('neo@nave:~/Taller$ rmdir vacio', 'neo@nave:~/Taller$ rmdir base', "rmdir: fallo al borrar 'base': El directorio no está vacío", 'neo@nave:~/Taller$ rm -r base'),
        tarjetas(['rmdir', 'Con red', 'Solo borra si está vacío'], ['rm -r', 'Sin red', 'Lo borra con todo lo de dentro']),
        nota('No pregunta y **no hay papelera**. Leed la ruta antes de pulsar Enter.'),
      ],
      antes: ['mkdir -p base/sala vacio'],
      notas: '`rm -r` es la orden **más peligrosa** de hoy.\n\nBuena costumbre: primero `ls -R`, después `rm -r` con **la misma ruta**. Con la flecha ↑ solo hay que cambiar el principio.',
    },
    {
      titulo: 'De Windows a Linux',
      cuerpo: [tarjetas(['mkdir', 'md'], ['mkdir -p', 'md, con varios niveles'], ['rmdir', 'rd'], ['rm -r', 'rd /s /q', 'Sin preguntar'], ['ls -R', 'tree /f', 'Sin el dibujo'])],
      notas: 'Tapa la columna de abajo y que la clase diga el equivalente.\n\nRecalca el de `rm -r`: equivale a la versión **que no pregunta**.',
    },
  ],
  ordenes: {
    mkdir: 'Crea directorios',
    'mkdir -p': 'Crea también los de encima',
    'ls -R': 'Lista todos los niveles',
    rmdir: 'Borra un directorio vacío',
    'rm -r': 'Borra un directorio con todo',
  },
  repaso: [
    ['Queréis crear Fotos y Vídeos a la vez', 'mkdir Fotos Vídeos'],
    ['Queréis crear Curso y, dentro, Redes', 'mkdir -p Curso/Redes'],
    ['Queréis ver Curso con todo lo de dentro', 'ls -R Curso'],
    ['Queréis borrar Fotos, que está vacía, sin riesgo', 'rmdir Fotos'],
    ['Queréis borrar Curso con todo dentro', 'rm -r Curso'],
  ],
};
