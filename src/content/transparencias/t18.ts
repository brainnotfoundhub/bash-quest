import { type Transparencias, consola, dos, nota, pregunta, rotulo, script, tarjetas } from './tipos';

export const t18: Transparencias = {
  mision: 18,
  objetivo: 'Hoy juntáis todo lo aprendido en una consola de administrador hecha por vosotros.',
  notasPortada: 'Pregunta para empezar: ¿cuántas veces habéis copiado y pegado el mismo trozo de código en esta unidad?',
  diapos: [
    {
      titulo: 'Una orden inventada',
      cuerpo: [
        dos(
          script('saludos.sh', '#!/bin/bash', 'function saluda {', '  echo "Hola, $1"', '}', 'saluda Sati', 'saluda Neo'),
          rotulo('Se escribe una vez, se usa dos', consola('$ bash saludos.sh', 'Hola, Sati', 'Hola, Neo')),
        ),
      ],
      notas: 'Definirla no hace nada: hay que **llamarla**. Pregunta qué saldría si quitamos las dos últimas líneas.',
    },
    {
      titulo: 'Tres reglas',
      cuerpo: [
        tarjetas(['Primero se define', 'Arriba del todo'], ['area 6 7', 'Los datos, detrás', 'Sin paréntesis'], ['$1, $2', 'Son los de la función', 'No los del script']),
        consola('neo@nave:~/Consola$ bash alreves.sh', 'alreves.sh: línea 2: avisa: orden no encontrada'),
      ],
      notas: 'El documento dice que el parámetro va entre paréntesis. En bash, `area(5)` da error de sintaxis: es `area 5`.',
    },
    {
      titulo: 'La receta de un menú',
      cuerpo: [
        script('menu.sh', '#!/bin/bash', 'function donde {', '  pwd', '}', 'o=""', 'while [ "$o" != "0" ]', 'do', '  echo "1 Dónde   0 Salir"', '  read o', '  case $o in', '  1) donde ;;', '  0) echo "Adiós" ;;', '  *) echo "No existe" ;;', '  esac', 'done'),
        nota('`while` repite, `read` pregunta, `case` decide y la función **hace**.'),
      ],
      notas: 'Recórrelo con el dedo como si fueras bash, eligiendo 1 y después 0. Es el esqueleto del jefe final: que lo copien.',
    },
    {
      titulo: 'Cómo escribir algo largo',
      cuerpo: [
        tarjetas(['Primero, el menú vacío', 'Que salga y que se pueda salir'], ['Después, una función', 'Se prueba'], ['Y otra', 'Se prueba'], ['Si se tuerce', 'bash -x']),
        pregunta('¿Qué es peor: un script de 40 líneas sin probar o cuatro de 10 probados?', 'Con los cuatro sabéis siempre dónde está el fallo: en lo último que habéis escrito.'),
      ],
      notas: 'Es la última misión antes de La Prueba. Dales tiempo: aquí caben las dos horas.',
    },
  ],
  ordenes: {
    function: 'Define una función',
    'llamar a una función': 'Por su nombre, con los datos detrás',
    '$1 en una función': 'El primer dato que se le da',
    menú: 'while, read y case juntos',
  },
  repaso: [
    ['Tenéis la función doble y queréis el doble de 8', 'doble 8'],
    ['¿Dónde se escriben las funciones?', 'Arriba, antes de usarlas'],
    ['¿Qué estructura elige la opción del menú?', 'case'],
    ['¿Y cuál hace que vuelva a salir?', 'while'],
    ['¿Entre qué signos va lo que hace la función?', '{ y }'],
  ],
};
