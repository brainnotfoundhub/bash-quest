import { conGente, texto } from './sistema';
import { type MissionDef, r } from './types';

const B = '/home/neo/Bucles';
const TABLA = texto('#!/bin/bash', 'read -p "¿Qué tabla? " n', 'for ((i=1;i<=10;i++))', 'do', '  echo "$n x $i = $((n * i))"', 'done');
const SALIR = texto('#!/bin/bash', 'r=""', 'while [ "$r" != "S" ]', 'do', '  read -p "Escribe S para salir: " r', 'done', 'echo "Adiós"');
const ATRAS = texto('#!/bin/bash', 'n=5', 'while [ $n -gt 0 ]', 'do', '  echo $n', '  n=$((n - 1))', 'done', 'echo "Ya"');

// Misión 17 · Bucles
export const m17: MissionDef = {
  id: 'm17',
  numero: 17,
  titulo: 'Bucles',
  introduccion: 'Smith se ha copiado a sí mismo unos cuantos miles de veces. Para ganarle hay que saber repetir: con una lista, con un contador o mientras haga falta.',
  comandosNuevos: ['for', 'for … in *', 'seq', 'for (( ))', 'while', 'while true'],
  cwdInicial: B,
  baseFs: conGente(
    {
      Bucles: {
        'agente.txt': texto('Yo.'),
        'mapa.txt': texto('Todo recto.'),
        'nota.txt': texto('No mires atrás.'),
        'eterno.sh': texto('#!/bin/bash', '# Tiene que contar de 1 a 5', 'n=1', 'while [ $n -le 5 ]', 'do', '  echo "Vuelta $n"', 'done'),
      },
    },
    {},
  ),
  tutorial: [
    {
      id: 'm17-t1',
      titulo: 'for … in',
      texto: '`for` repite algo **una vez por cada cosa de una lista**. Se puede escribir en una sola línea: `for n in 1 2 3 4 ; do echo Agente $n ; done`.',
      explicacion:
        'La variable `n` va tomando cada valor de la lista: primero 1, después 2… Lo que hay entre `do` y `done` se repite en cada vuelta.\n\nLa lista puede ser de cualquier cosa: `for n in Neo Trinity Mouse` también vale.',
      comandoSugerido: 'for n in 1 2 3 4 ; do echo Agente $n ; done',
      validador: { t: 'ran', patron: r`^for\s+\w+\s+in\s+1 2 3 4\s*;\s*do\s.*done$`, salida: r`^Agente 1\nAgente 2\nAgente 3\nAgente 4$` },
    },
    {
      id: 'm17-t2',
      titulo: 'Todos los ficheros',
      texto: 'Si la lista es un `*`, se recorren **los ficheros** del directorio: `for f in * ; do echo Fichero $f ; done`.',
      explicacion: 'Esta vez el asterisco sociable te viene bien. Y con `*.txt`, solo los de texto.\n\nEs lo que más usan los administradores: hacer lo mismo con cien ficheros sin tocar cien veces el ratón.',
      comandoSugerido: 'for f in * ; do echo Fichero $f ; done',
      validador: { t: 'ran', patron: r`^for\s+\w+\s+in\s+\*(\.txt)?\s*;\s*do\s.*done$`, salida: r`Fichero agente\.txt\n(.*\n)*Fichero nota\.txt` },
    },
    {
      id: 'm17-t3',
      titulo: 'seq',
      texto: 'Para contar hasta 100 no vas a escribir la lista a mano. `seq` la fabrica. Prueba `seq 1 5` y después úsalo dentro del bucle, entre acentos graves:\n```\nfor i in `seq 1 5` ; do echo Copia $i ; done\n```',
      explicacion: 'Bash hace primero lo que hay entre los acentos, y el `for` recibe `1 2 3 4 5`. Es el mismo truco que usaste para guardar un cálculo.\n\nCambia el 5 por un 1000 y ya eres más rápido que Smith.',
      comandoSugerido: 'seq 1 5',
      solucion: { comandos: ['seq 1 5', 'for i in `seq 1 5` ; do echo Copia $i ; done'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Una serie', t: 'ran', patron: r`^seq\s+(1\s+)?5$`, salida: r`^4\n5$` },
          { nombre: 'Un bucle con seq', t: 'ran', patron: '^for\\s.*(`|\\$\\()seq\\s.*done$', salida: r`Copia 5` },
        ],
      },
    },
    {
      id: 'm17-t4',
      titulo: 'for (( )): con contador',
      texto: 'Hay otra forma, con tres partes: **dónde empieza**, **hasta cuándo** y **cuánto sube**. Crea `tabla.sh` y ejecútalo con `bash tabla.sh`:\n```\n#!/bin/bash\nread -p "¿Qué tabla? " n\nfor ((i=1;i<=10;i++))\ndo\n  echo "$n x $i = $((n * i))"\ndone\n```',
      explicacion:
        '`i=1` se hace una vez, al principio. `i<=10` se mira antes de cada vuelta. `i++` suma uno al final de cada vuelta.\n\nAquí sí se usa `<=`, porque estamos entre dobles paréntesis, que es terreno de matemáticas. Ojo: con `sh` esto no funciona. Usa `bash` o `./`.',
      comandoSugerido: 'nano tabla.sh',
      solucion: { comandos: ['nano tabla.sh', 'bash tabla.sh'], ficheros: { [`${B}/tabla.sh`]: TABLA }, respuestas: ['7'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'La tabla sale entera', t: 'script', ruta: `${B}/tabla.sh`, casos: [{ stdin: ['3'], salidaEsperada: ['3 x 1 = 3', '3 x 2 = 6', '3 x 10 = 30'], modo: 'contiene' }] },
          { nombre: 'Ejecutada', t: 'ran', patron: r`^(bash\s+|\./)tabla\.sh$`, salida: r`x 10 =` },
        ],
      },
    },
    {
      id: 'm17-t5',
      titulo: 'while',
      texto: '`while` repite **mientras** se cumpla una condición, sin saber cuántas veces serán. Crea `salir.sh` y pruébalo:\n```\n#!/bin/bash\nr=""\nwhile [ "$r" != "S" ]\ndo\n  read -p "Escribe S para salir: " r\ndone\necho "Adiós"\n```',
      explicacion:
        'Antes de cada vuelta mira la condición. Si se cumple, otra vuelta; si no, sigue por debajo del `done`.\n\nLa `r` del final de `read` es importante: sin ella, la respuesta no llegaría a la variable y no habría manera de salir.',
      comandoSugerido: 'nano salir.sh',
      solucion: { comandos: ['nano salir.sh', 'bash salir.sh'], ficheros: { [`${B}/salir.sh`]: SALIR }, respuestas: ['no', 'S'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Insiste hasta la S', t: 'script', ruta: `${B}/salir.sh`, casos: [{ stdin: ['no', 'quizá', 'S'], salidaEsperada: ['Adiós'], modo: 'contiene' }] },
          { nombre: 'Ejecutado', t: 'ran', patron: r`^(bash\s+|\./)salir\.sh$`, salida: 'Adiós' },
        ],
      },
    },
    {
      id: 'm17-t6',
      titulo: 'Cuenta atrás',
      texto: 'También sirve para contar, si **tú** cambias el número en cada vuelta. Crea `atras.sh` y ejecútalo:\n```\n#!/bin/bash\nn=5\nwhile [ $n -gt 0 ]\ndo\n  echo $n\n  n=$((n - 1))\ndone\necho "Ya"\n```',
      explicacion: 'La línea clave es `n=$((n - 1))`. Si se te olvida, `n` vale siempre 5, la condición se cumple siempre y el bucle no termina **nunca**.',
      comandoSugerido: 'nano atras.sh',
      solucion: { comandos: ['nano atras.sh', 'bash atras.sh'], ficheros: { [`${B}/atras.sh`]: ATRAS } },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Cuenta de 5 a 1', t: 'script', ruta: `${B}/atras.sh`, casos: [{ salidaEsperada: ['5', '4', '3', '2', '1', 'Ya'], modo: 'igual' }] },
          { nombre: 'Ejecutado', t: 'ran', patron: r`^(bash\s+|\./)atras\.sh$` },
        ],
      },
    },
    {
      id: 'm17-t7',
      titulo: 'Para siempre: true',
      texto: 'A veces se quiere un bucle sin fin. `true` siempre dice que sí. Escribe `while true ; do echo Yo ; sleep 1 ; done` y, cuando te canses de Smith, **Ctrl+C**.',
      explicacion: 'Así trabajan los demonios: dan vueltas esperando a que pase algo. El `sleep 1` es para que descansen: sin él, se comerían el procesador.\n\nSi un script tuyo no acaba nunca, ya sabes: Ctrl+C. Listo para los retos.',
      comandoSugerido: 'while true ; do echo Yo ; sleep 1 ; done',
      solucion: { comandos: ['while true ; do echo Yo ; sleep 1 ; done'], respuestas: ['^C'] },
      validador: { t: 'ran', patron: r`^while\s+true\s*;\s*do\s.*done$`, salida: r`^Yo\nYo` },
    },
  ],
  retos: [
    {
      id: 'm17-r1',
      titulo: 'Pasar lista',
      enunciado: 'Escribe `agentes.sh`. Recibe un número y dice un agente por línea, desde el 1 hasta ese número. Con 3:\n```\nAgente 1\nAgente 2\nAgente 3\n```',
      validador: {
        t: 'script',
        ruta: `${B}/agentes.sh`,
        casos: [
          { args: ['3'], salidaEsperada: ['Agente 1', 'Agente 2', 'Agente 3'], modo: 'igual' },
          { args: ['5'], salidaEsperada: ['Agente 1', 'Agente 2', 'Agente 3', 'Agente 4', 'Agente 5'], modo: 'igual' },
        ],
      },
      pista1: 'El final de la serie es `$1`. Te vale `seq` o el `for` de los dobles paréntesis.',
      pista2: 'Dentro de `agentes.sh`:\n```\n#!/bin/bash\nfor i in `seq 1 $1`\ndo\n  echo "Agente $i"\ndone\n```',
      solucion: { comandos: ['nano agentes.sh'], ficheros: { [`${B}/agentes.sh`]: texto('#!/bin/bash', 'for i in `seq 1 $1`', 'do', '  echo "Agente $i"', 'done') } },
    },
    {
      id: 'm17-r2',
      titulo: 'Copias de seguridad',
      enunciado: 'Escribe `copias.sh`: por **cada** fichero `.txt` del directorio, hace una copia con `.bak` detrás. De `mapa.txt` sale `mapa.txt.bak`. Tiene que valer también para los que se creen mañana.',
      validador: {
        t: 'script',
        ruta: `${B}/copias.sh`,
        casos: [
          {
            salidaEsperada: [],
            modo: 'contiene',
            fsAdicional: { home: { neo: { Bucles: { 'futuro.txt': 'mañana\n' } } } },
            efectosFs: [{ contenido: `${B}/mapa.txt.bak`, contiene: 'recto' }, { existe: `${B}/nota.txt.bak` }, { contenido: `${B}/futuro.txt.bak`, contiene: 'mañana' }, { existe: `${B}/mapa.txt` }, { noExiste: `${B}/eterno.sh.bak` }],
          },
        ],
      },
      pista1: 'La lista del `for` es `*.txt`. Dentro, un `cp` del fichero a su propio nombre con `.bak` pegado.',
      pista2: 'Dentro de `copias.sh`:\n```\n#!/bin/bash\nfor f in *.txt\ndo\n  cp "$f" "$f.bak"\ndone\n```',
      solucion: { comandos: ['nano copias.sh'], ficheros: { [`${B}/copias.sh`]: texto('#!/bin/bash', 'for f in *.txt', 'do', '  cp "$f" "$f.bak"', 'done') } },
    },
    {
      id: 'm17-r3',
      titulo: 'El bucle eterno',
      enunciado: '`eterno.sh` tendría que contar de 1 a 5 y no acaba nunca. Pruébalo, con Ctrl+C a mano, y arréglalo.',
      validador: { t: 'script', ruta: `${B}/eterno.sh`, casos: [{ salidaEsperada: ['Vuelta 1', 'Vuelta 2', 'Vuelta 3', 'Vuelta 4', 'Vuelta 5'], modo: 'igual' }] },
      pista1: 'La condición depende de `n`. ¿En qué línea cambia `n`?',
      pista2: 'Antes del `done`, añade esta línea:\n```\n  n=$((n + 1))\n```',
      solucion: { comandos: ['nano eterno.sh', 'bash eterno.sh'], ficheros: { [`${B}/eterno.sh`]: texto('#!/bin/bash', '# Tiene que contar de 1 a 5', 'n=1', 'while [ $n -le 5 ]', 'do', '  echo "Vuelta $n"', '  n=$((n + 1))', 'done') } },
    },
    {
      id: 'm17-r4',
      titulo: 'Sumar Smiths',
      enunciado: 'Escribe `suma.sh`. Recibe un número y suma **todos** los que hay desde 1 hasta él. Con 4 son 1 + 2 + 3 + 4:\n```\nTotal: 10\n```',
      validador: {
        t: 'script',
        ruta: `${B}/suma.sh`,
        casos: [
          { args: ['4'], salidaEsperada: ['Total: 10'], modo: 'igual' },
          { args: ['100'], salidaEsperada: ['Total: 5050'], modo: 'igual' },
        ],
      },
      pista1: 'Hace falta una variable que empiece en 0 y que en cada vuelta se quede con lo que tenía más el número nuevo. El `echo` va después del `done`.',
      pista2: 'Dentro de `suma.sh`:\n```\n#!/bin/bash\ntotal=0\nfor ((i=1;i<=$1;i++))\ndo\n  total=$((total + i))\ndone\necho "Total: $total"\n```',
      solucion: { comandos: ['nano suma.sh'], ficheros: { [`${B}/suma.sh`]: texto('#!/bin/bash', 'total=0', 'for ((i=1;i<=$1;i++))', 'do', '  total=$((total + i))', 'done', 'echo "Total: $total"') } },
    },
    {
      id: 'm17-r5',
      titulo: 'Quién es quién',
      enunciado: 'Escribe `revisar.sh`. Recorre **todo** lo que hay en el directorio y dice de cada cosa si es un directorio o un fichero, así:\n```\nCeldas: directorio\nagente.txt: fichero\n```',
      setup: { home: { neo: { Bucles: { Celdas: {} } } } },
      validador: {
        t: 'script',
        ruta: `${B}/revisar.sh`,
        casos: [
          { salidaEsperada: ['agente.txt: fichero'], modo: 'contiene', noContiene: ['agente.txt: directorio', 'Celdas: fichero'] },
          { salidaEsperada: ['Celdas: directorio'], modo: 'contiene' },
          { salidaEsperada: ['mapa.txt: fichero', 'nota.txt: fichero'], modo: 'contiene' },
        ],
      },
      pista1: 'Un `for` con `*` y, dentro, un `if` con `-d`. Cada uno con su cierre: primero `fi` y después `done`.',
      pista2: 'Dentro de `revisar.sh`:\n```\n#!/bin/bash\nfor f in *\ndo\n  if [ -d "$f" ]\n  then\n    echo "$f: directorio"\n  else\n    echo "$f: fichero"\n  fi\ndone\n```',
      solucion: { comandos: ['nano revisar.sh'], ficheros: { [`${B}/revisar.sh`]: texto('#!/bin/bash', 'for f in *', 'do', '  if [ -d "$f" ]', '  then', '    echo "$f: directorio"', '  else', '    echo "$f: fichero"', '  fi', 'done') } },
    },
    {
      id: 'm17-r6',
      titulo: 'Jefe: aguantar la puerta',
      jefe: true,
      enunciado:
        'Sati sostiene la puerta. Escribe `puerta.sh`:\n1. Pregunta la contraseña **una y otra vez** hasta que sea `limbo`.\n2. Cada vez que fallen, dice `Fallo` y el número de fallos: `Fallo 1`, `Fallo 2`…\n3. Cuando acierten, dice `Abierta tras 2 fallos`, con los que hayan sido.\n4. Pero al **quinto** fallo dice `Puerta sellada` y termina, sin preguntar más.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Acierta a la primera', t: 'script', ruta: `${B}/puerta.sh`, casos: [{ stdin: ['limbo'], salidaEsperada: ['Abierta tras 0 fallos'], modo: 'contiene', noContiene: ['Fallo 1', 'sellada'] }] },
          { nombre: 'Cuenta los fallos', t: 'script', ruta: `${B}/puerta.sh`, casos: [{ stdin: ['a', 'b', 'limbo'], salidaEsperada: ['Fallo 1', 'Fallo 2', 'Abierta tras 2 fallos'], modo: 'contiene', noContiene: ['Fallo 3', 'sellada'] }] },
          { nombre: 'Se sella al quinto', t: 'script', ruta: `${B}/puerta.sh`, casos: [{ stdin: ['a', 'b', 'c', 'd', 'e', 'limbo'], salidaEsperada: ['Fallo 5', 'Puerta sellada'], modo: 'contiene', noContiene: ['Abierta', 'Fallo 6'] }] },
        ],
      },
      pista1: 'Un `while` que compare la clave, y un contador que empiece en 0. Dentro: preguntar; si está mal, sumar uno y avisar; y si ya van cinco, `exit`.',
      pista2: 'Dentro de `puerta.sh`:\n```\n#!/bin/bash\nfallos=0\nread -p "Contraseña: " c\nwhile [ "$c" != "limbo" ]\ndo\n  fallos=$((fallos + 1))\n  echo "Fallo $fallos"\n  if [ $fallos -eq 5 ]\n  then\n    echo "Puerta sellada"\n    exit 1\n  fi\n  read -p "Contraseña: " c\ndone\necho "Abierta tras $fallos fallos"\n```',
      solucion: {
        comandos: ['nano puerta.sh', 'bash puerta.sh'],
        ficheros: {
          [`${B}/puerta.sh`]: texto('#!/bin/bash', 'fallos=0', 'read -p "Contraseña: " c', 'while [ "$c" != "limbo" ]', 'do', '  fallos=$((fallos + 1))', '  echo "Fallo $fallos"', '  if [ $fallos -eq 5 ]', '  then', '    echo "Puerta sellada"', '    exit 1', '  fi', '  read -p "Contraseña: " c', 'done', 'echo "Abierta tras $fallos fallos"'),
        },
        respuestas: ['filete', 'limbo'],
      },
    },
  ],
};
