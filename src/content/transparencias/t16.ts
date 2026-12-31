import { type Transparencias, consola, dos, nota, pregunta, rotulo, script, tarjetas } from './tipos';

export const t16: Transparencias = {
  mision: 16,
  objetivo: 'Hoy aprendéis a que un script decida por su cuenta.',
  notasPortada: 'Pregunta para empezar: decid en voz alta una regla con «si… si no…». Por ejemplo, «si llueve, cojo el paraguas; si no, las gafas de sol».',
  diapos: [
    {
      titulo: 'Preguntar: test y [ ]',
      cuerpo: [
        consola('neo@nave:~/Puertas$ [ 5 -gt 3 ] ; echo $?', '0', 'neo@nave:~/Puertas$ [ 5 -gt 9 ] ; echo $?', '1'),
        nota('**0 es verdadero.** Y los corchetes, con espacios por dentro.'),
      ],
      notas: '`test 5 -gt 3` es lo mismo que con corchetes.\n\nUna imagen del documento pone `[ $n -gt 5]`, sin el último espacio: da error. Es el fallo más repetido de toda la unidad.',
    },
    {
      titulo: 'Qué se puede preguntar',
      cuerpo: [
        tarjetas(['-eq -ne -lt -le -gt -ge', 'Números', 'igual, distinto, menor, mayor…'], ['=  !=  -z  -n', 'Textos', 'igual, distinto, vacío, con algo'], ['-e  -f  -d  -s', 'Ficheros', 'existe, fichero, directorio, con datos'], ['-r  -w  -x', 'Permisos', 'leer, escribir, ejecutar']),
        pregunta('¿Por qué no `[ 5 > 3 ]`?', 'Porque `>` guarda en un fichero: crearía uno llamado `3`.'),
      ],
      notas: 'No hay que saberse la lista: está en la chuleta. Sí hay que saber que **números y textos se comparan de forma distinta**.',
    },
    {
      titulo: 'if … then … else … fi',
      cuerpo: [
        dos(
          script('edad.sh', '#!/bin/bash', 'if [ $1 -ge 18 ]', 'then', '  echo "Puedes pasar"', 'else', '  echo "Todavía no"', 'fi'),
          rotulo('Dos pruebas', consola('$ bash edad.sh 20', 'Puedes pasar', '$ bash edad.sh 15', 'Todavía no')),
        ),
      ],
      notas: 'El `else` es **opcional**: la autoevaluación del documento dice que hace falta, y el propio texto explica que no.\n\nPara más de dos caminos, `elif`, con su `then`.',
    },
    {
      titulo: 'case: elegir de una lista',
      cuerpo: [
        dos(
          script('anden.sh', '#!/bin/bash', 'case $1 in', '[1-5]) echo "A Zion" ;;', '[6-9]) echo "A Mobil" ;;', '*) echo "Cerrado" ;;', 'esac'),
          rotulo('Tres pruebas', consola('$ bash anden.sh 3', 'A Zion', '$ bash anden.sh 8', 'A Mobil', '$ bash anden.sh x', 'Cerrado')),
        ),
      ],
      notas: 'Cada opción se cierra con **dos** puntos y coma. El `*` va el último: si va el primero, los demás no se miran nunca.\n\n`fi` y `esac` son `if` y `case` del revés.',
    },
  ],
  ordenes: {
    test: 'Comprueba algo',
    '[ ]': 'Lo mismo, con corchetes',
    '-lt -gt -eq': 'Comparar números',
    '-e -f -d': 'Preguntar por ficheros',
    '= != -z -n': 'Comparar textos',
    true: 'Siempre verdadero',
    false: 'Siempre falso',
    if: 'Si se cumple…',
    else: 'Si no…',
    elif: 'Si no, pero sí…',
    case: 'Según el valor',
    exit: 'Termina, con un código',
  },
  repaso: [
    ['¿Es n mayor que 10?', '[ $n -gt 10 ]'],
    ['¿Existe notas.txt?', '[ -e notas.txt ]'],
    ['¿Está vacía la variable x?', '[ -z "$x" ]'],
    ['¿Con qué se cierra un if?', 'fi'],
    ['¿Y un case?', 'esac'],
  ],
};
