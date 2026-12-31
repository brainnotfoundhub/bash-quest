import { type Transparencias, consola, nota, piezas, pregunta, tarjetas } from './tipos';

export const t09: Transparencias = {
  mision: 9,
  objetivo: 'Hoy aprendéis a escribir todos los permisos con tres cifras, y a cambiar de dueño.',
  notasPortada: 'Pregunta para empezar: con tres interruptores de sí o no, ¿cuántas combinaciones hay? (Ocho: del 0 al 7.)',
  diapos: [
    {
      titulo: '4, 2 y 1',
      cuerpo: [
        tarjetas(['r = 4', 'Leer'], ['w = 2', 'Escribir'], ['x = 1', 'Ejecutar']),
        nota('Se **suman**: `rw-` es 4 + 2 = **6**, y `r-x` es 4 + 1 = **5**.'),
        pregunta('¿Y `-wx`? ¿Y `---`?', '3 y 0.'),
      ],
      notas: 'Es binario disfrazado: `rwx` es 111, `r-x` es 101. Con esos valores, cada suma solo puede salir de una manera.',
    },
    {
      titulo: 'Tres cifras, tres tríos',
      cuerpo: [
        piezas(['chmod', 'orden', 'Cambiar permisos'], ['7', 'orden', 'Dueño', 'rwx'], ['6', 'opcion', 'Grupo', 'rw-'], ['4', 'ruta', 'Demás', 'r--'], ['puerta3.sh', 'texto', 'Fichero']),
        consola('neo@nave:~/Cerrajeria$ chmod 764 puerta3.sh', 'neo@nave:~/Cerrajeria$ ls -l puerta3.sh', '-rwxrw-r-- 1 neo neo …puerta3.sh'),
      ],
      notas: 'Con letras **retocas** lo que había. Con números dices **cómo queda entero**.',
    },
    {
      titulo: 'Las que más se usan',
      cuerpo: [
        tarjetas(['600', 'Privado', 'Solo el dueño lee y escribe'], ['644', 'Fichero normal', 'Todos leen, el dueño escribe'], ['755', 'Directorio o programa', 'Todos entran, el dueño manda'], ['777', 'Mala idea', 'Cualquiera hace cualquier cosa']),
      ],
      notas: 'Si buscan en internet «permiso denegado», alguien les dirá que pongan 777. Funciona igual que quitar la puerta cuando pierdes la llave.',
    },
    {
      titulo: 'Cambiar de dueño y de grupo',
      cuerpo: [
        consola('neo@nave:~/Cerrajeria$ sudo chown cerrajero llave.txt', 'neo@nave:~/Cerrajeria$ sudo chgrp nave llave.txt', 'neo@nave:~/Cerrajeria$ ls -l llave.txt', '-rw-rw-r-- 1 cerrajero nave …llave.txt'),
        nota('Primero **quién**, después **qué**. Y siempre con `sudo`.'),
      ],
      notas: 'Situación típica: copias algo con `sudo cp` y luego no puedes cambiarlo, porque la copia es de root. Se arregla con `chown`.',
    },
  ],
  ordenes: {
    'chmod 764': 'Los nueve permisos de una vez',
    '4 2 1': 'Lo que vale r, w y x',
    chown: 'Cambia el dueño',
    chgrp: 'Cambia el grupo',
  },
  repaso: [
    ['¿Qué número es rwxr-xr-x?', '755'],
    ['¿Cómo se ve un fichero con 640?', '-rw-r-----'],
    ['Queréis que diario.txt sea solo para vosotros', 'chmod 600 diario.txt'],
    ['Queréis dar trabajo.txt a ana', 'sudo chown ana trabajo.txt'],
    ['Queréis que Proyecto sea del grupo clase', 'sudo chgrp clase Proyecto'],
  ],
};
