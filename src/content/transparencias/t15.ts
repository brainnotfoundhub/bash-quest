import { type Transparencias, consola, dos, nota, pregunta, rotulo, script, tarjetas } from './tipos';

export const t15: Transparencias = {
  mision: 15,
  objetivo: 'Hoy aprendéis a hacer cuentas en un script y a encontrar dónde falla.',
  notasPortada: 'Pregunta para empezar: ¿cuánto es siete entre dos? ¿Seguro? Pues hoy va a ser tres.',
  diapos: [
    {
      titulo: 'expr',
      cuerpo: [
        consola('neo@nave:~/Enfermeria$ expr 7 + 2', '9', 'neo@nave:~/Enfermeria$ expr 7 / 2', '3', 'neo@nave:~/Enfermeria$ expr 7 % 2', '1', 'neo@nave:~/Enfermeria$ expr 7+2', '7+2'),
        nota('Todo separado por **espacios** y solo números **enteros**.'),
      ],
      notas: 'El resto sirve para saber si un número es par, para dar turnos o para pasar minutos a horas.',
    },
    {
      titulo: 'El asterisco es un comodín',
      cuerpo: [
        consola('neo@nave:~/Enfermeria$ expr 6 * 7', 'expr: …', 'neo@nave:~/Enfermeria$ expr 6 \\* 7', '42'),
        pregunta('¿Qué ha recibido `expr` la primera vez?', 'Los nombres de todos los ficheros del directorio, en el sitio del `*`.'),
      ],
      notas: 'El primer ejemplo del documento (`expr $x * $y`) tiene este fallo. Más adelante, en el script completo, ya lo escribe bien, con la barra.\n\nHaz que escriban `echo *` para verlo.',
    },
    {
      titulo: 'Guardar y calcular mejor',
      cuerpo: [
        dos(
          rotulo('Con acentos graves', consola('$ total=`expr 9 + 9`', '$ echo $total', '18')),
          rotulo('Con dobles paréntesis', consola('$ total=$((9 * 9))', '$ echo $total', '81')),
        ),
        nota('Dentro de `$(( ))`, el `*` no necesita barra.'),
      ],
      notas: 'En el documento sale `$((2/2])`, con un corchete: es una errata, van dos paréntesis.\n\n`$[ ]` hace lo mismo y está anticuado: solo para reconocerlo.',
    },
    {
      titulo: 'Paso a paso: bash -x',
      cuerpo: [
        dos(
          script('termometro.sh', '#!/bin/bash', 'grados=36', 'fiebre=$((grados + 2))', 'echo "Sati está a $fiebres grados"'),
          rotulo('¿Dónde está el fallo?', consola('$ bash -x termometro.sh', '+ grados=36', '+ fiebre=38', "+ echo 'Sati está a  grados'", 'Sati está a  grados')),
        ),
      ],
      notas: 'Déjales un minuto antes de decir nada. `$fiebres` lleva una **s** de más.\n\n*Bug* significa bicho. En 1947 encontraron uno de verdad, una polilla, dentro de un ordenador, y la pegaron en el cuaderno.',
    },
    {
      titulo: '-x o -v',
      cuerpo: [
        tarjetas(['bash -x script.sh', 'Con los valores ya puestos', 'Casi siempre, esta'], ['bash -v script.sh', 'Tal como está escrito', 'Para ver por dónde va']),
      ],
      notas: 'Método para el resto del curso: leer el **número de línea** del error, mirar esa línea y la de encima, y si no se ve, `bash -x`.',
    },
  ],
  ordenes: {
    expr: 'Calcula con enteros',
    '\\*': 'Multiplicar con expr',
    '`orden`': 'Lo que dice esa orden',
    '$(( ))': 'Calcula lo de dentro',
    '$[ ]': 'Lo mismo, a la antigua',
    '%': 'El resto de una división',
    'bash -x': 'Ejecuta paso a paso',
    'bash -v': 'Enseña cada línea según la lee',
  },
  repaso: [
    ['Queréis multiplicar 8 por 9 con expr', 'expr 8 \\* 9'],
    ['Y con dobles paréntesis', 'echo $((8 * 9))'],
    ['Queréis sumar 1 a n', 'n=$((n + 1))'],
    ['¿Cuánto es expr 10 % 3?', '1'],
    ['Un script hace cosas raras', 'bash -x script.sh'],
  ],
};
