import { type Transparencias, consola, dos, nota, pregunta, rotulo, script, tarjetas } from './tipos';

export const t17: Transparencias = {
  mision: 17,
  objetivo: 'Hoy aprendéis a que el ordenador repita por vosotros.',
  notasPortada: 'Pregunta para empezar: hay que cambiar el nombre a 500 fotos. ¿Cuánto tardaríais a mano? ¿Y si la orden se escribiera una vez?',
  diapos: [
    {
      titulo: 'for: una vuelta por cada cosa',
      cuerpo: [
        consola('neo@nave:~/Bucles$ for n in Neo Mouse Sati ; do echo Hola, $n ; done', 'Hola, Neo', 'Hola, Mouse', 'Hola, Sati'),
        consola('neo@nave:~/Bucles$ for f in *.txt ; do echo Hay $f ; done', 'Hay agente.txt', 'Hay mapa.txt', 'Hay nota.txt'),
      ],
      notas: 'Represéntalo: tres alumnos en fila son la lista. Tú eres el bucle y haces lo mismo con cada uno.',
    },
    {
      titulo: 'Contar',
      cuerpo: [
        dos(
          script('uno.sh', '#!/bin/bash', 'for i in `seq 1 3`', 'do', '  echo $i', 'done'),
          script('dos.sh', '#!/bin/bash', 'for ((i=1;i<=3;i++))', 'do', '  echo $i', 'done'),
        ),
        consola('$ bash uno.sh', '1', '2', '3', '$ bash dos.sh', '1', '2', '3'),
      ],
      notas: 'Las tres partes de la segunda: **dónde empieza; mientras qué; cuánto cambia**.\n\nEn la tabla de multiplicar del documento, `echo $n * $i` va sin comillas y el `*` se convierte en nombres de ficheros. Con comillas funciona.',
    },
    {
      titulo: 'while: mientras se cumpla',
      cuerpo: [
        dos(
          script('atras.sh', '#!/bin/bash', 'n=3', 'while [ $n -gt 0 ]', 'do', '  echo $n', '  n=$((n - 1))', 'done', 'echo "Ya"'),
          rotulo('Cuenta atrás', consola('$ bash atras.sh', '3', '2', '1', 'Ya')),
        ),
        pregunta('¿Y si borro la línea `n=$((n - 1))`?', 'No termina nunca. **Ctrl+C**.'),
      ],
      notas: 'En el ejemplo del documento, el `read` no lleva variable: la condición no cambia nunca y ni siquiera empieza bien. Tiene que ser `read -p "…" EN`.',
    },
    {
      titulo: '¿Cuál uso?',
      cuerpo: [
        tarjetas(['for … in', 'Tengo una lista', 'Ficheros, nombres, parámetros'], ['for (( ))', 'Sé cuántas veces', 'De 1 a 10'], ['while', 'No sé cuántas', 'Hasta que acierte, hasta que salga'], ['while true', 'Siempre', 'Con un sleep dentro']),
        nota('Todos se abren con `do` y se cierran con `done`.'),
      ],
      notas: 'Lanza situaciones y que digan cuál: pasar lista; esperar a que alguien conteste; lanzar un dado diez veces; vigilar un disco toda la noche.',
    },
  ],
  ordenes: {
    for: 'Repite por cada valor',
    'for … in *': 'Por cada fichero',
    seq: 'Serie de números',
    'for (( ))': 'Con contador',
    while: 'Repite mientras se cumpla',
    'while true': 'Repite siempre',
  },
  repaso: [
    ['Queréis hacer algo con cada .jpg', 'for f in *.jpg'],
    ['Queréis los números del 1 al 50', 'seq 1 50'],
    ['¿Entre qué palabras va lo que se repite?', 'do y done'],
    ['Repetir hasta que escriban S', 'while [ "$r" != "S" ]'],
    ['Un bucle no termina', 'Ctrl+C'],
  ],
};
