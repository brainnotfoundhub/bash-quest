import { type Transparencias, consola, dos, nota, piezas, pregunta, rotulo, script, tarjetas } from './tipos';

export const t14: Transparencias = {
  mision: 14,
  objetivo: 'Hoy aprendéis a que vuestros scripts recuerden, pregunten y reciban datos.',
  notasPortada: 'Pregunta para empezar: un programa que siempre dice «Hola, Neo», ¿de qué le sirve a Trinity?',
  diapos: [
    {
      titulo: 'Cajas con nombre',
      cuerpo: [
        consola('neo@nave:~/Traductor$ nave=Logos', 'neo@nave:~/Traductor$ echo $nave', 'Logos', 'neo@nave:~/Traductor$ nave = Logos', 'nave: no se encontró la orden'),
        nota('Para guardar, **sin `$` y sin espacios**. Para usar, con `$`.'),
      ],
      notas: 'El documento dice que también se asigna con `set`, y pone `$colores = (…)`. Ninguna de las dos funciona en bash: es `nombre=valor`, sin más.\n\nEn un `.bat`: `set nave=Logos` y `%nave%`.',
    },
    {
      titulo: 'Preguntar: read',
      cuerpo: [
        script('pregunta.sh', '#!/bin/bash', 'read -p "¿Cómo te llamas? " nombre', 'echo "Hola, $nombre"'),
        pregunta('¿Y si pongo `\'Hola, $nombre\'`, con comillas simples?', 'Sale `Hola, $nombre`, tal cual. Las simples no miran dentro.'),
      ],
      notas: 'Pruébalo en directo con el nombre de alguien de clase. Haz notar el espacio antes de cerrar las comillas de la pregunta.',
    },
    {
      titulo: 'Recibir: parámetros',
      cuerpo: [
        piezas(['./params.sh', 'orden', '$0', 'el nombre'], ['Zion', 'texto', '$1'], ['"La Logos"', 'ruta', '$2', 'las comillas lo hacen uno']),
        consola('neo@nave:~/Traductor$ ./params.sh Zion "La Logos"', 'Me llamo ./params.sh', 'Primero: Zion', 'Segundo: La Logos', 'En total: 2', 'Todos: Zion La Logos'),
      ],
      notas: 'Es lo mismo que hacen `cp origen destino` o `mkdir nombre`: reciben datos detrás.\n\nPregunta: sin comillas, ¿cuántos parámetros serían?',
    },
    {
      titulo: 'Variables que ya existen',
      cuerpo: [
        dos(
          rotulo('Del sistema', tarjetas(['$HOME', 'Tu carpeta personal'], ['$PWD', 'Dónde estás'], ['$PATH', 'Dónde se buscan los programas'])),
          rotulo('De la última orden', tarjetas(['$?', '¿Ha ido bien?', '0 es que sí'], ['$$', 'PID de la shell'], ['$_', 'Lo último que escribiste'])),
        ),
      ],
      notas: '`$?` se borra con cada orden. Si la necesitáis más tarde, guardadla enseguida: `codigo=$?`.',
    },
    {
      titulo: 'Listas',
      cuerpo: [
        consola('neo@nave:~/Traductor$ colores=(rojo verde azul)', 'neo@nave:~/Traductor$ echo ${colores[0]}', 'rojo', 'neo@nave:~/Traductor$ echo ${colores[@]}', 'rojo verde azul'),
        pregunta('¿Cómo saco `azul`?', '`${colores[2]}`: se cuenta desde cero.'),
      ],
      notas: 'Contar desde cero cuesta. Truco: el número dice **cuántos hay delante**.',
    },
  ],
  ordenes: {
    '=': 'Guarda un valor',
    $variable: 'Lo que hay guardado',
    read: 'Lee lo que se escribe',
    'read -p': 'Pregunta y lee',
    '$HOME $PATH $PWD': 'Variables del sistema',
    '$1 $2 $0': 'Parámetros y nombre del script',
    '$# $@ $*': 'Cuántos y cuáles',
    '$? $$ $_': 'Resultado, PID y lo último escrito',
    listas: 'Varios valores en una variable',
  },
  repaso: [
    ['Queréis guardar 5 en edad', 'edad=5'],
    ['Queréis preguntar la edad', 'read -p "Edad: " edad'],
    ['¿Qué es $2 en ./s.sh uno dos tres?', 'dos'],
    ['¿Y $#?', '3'],
    ['¿Qué dice $? si todo ha ido bien?', '0'],
  ],
};
