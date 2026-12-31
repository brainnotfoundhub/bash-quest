import { conGente, texto } from './sistema';
import { type MissionDef, r } from './types';

const T = '/home/neo/Traductor';
const PARAMS = texto('#!/bin/bash', 'echo "Me llamo $0"', 'echo "Primero: $1"', 'echo "Segundo: $2"', 'echo "En total: $#"', 'echo "Todos: $@"');
const PREGUNTA = texto('#!/bin/bash', 'read -p "¿Cómo te llamas? " nombre', 'echo "Hola, $nombre"');

// Misión 14 · Variables y parámetros
export const m14: MissionDef = {
  id: 'm14',
  numero: 14,
  titulo: 'Variables y parámetros',
  introduccion: 'Sati piensa en porcentajes y aquí se habla en dólares. Enséñale a guardar datos, a preguntarlos y a recibirlos cuando la llaman.',
  comandosNuevos: ['=', '$variable', 'read', 'read -p', '$HOME $PATH $PWD', '$1 $2 $0', '$# $@ $*', '$? $$ $_', 'listas'],
  cwdInicial: T,
  baseFs: conGente(
    {
      Traductor: {
        'params.sh': { contenido: PARAMS, modo: 0o775 },
        'tren.sh': texto('#!/bin/bash', 'destino = Zion', 'echo "Tren con destino $destino"'),
        'menu.txt': texto('Filete', 'Otro filete'),
      },
    },
    {},
  ),
  tutorial: [
    {
      id: 'm14-t1',
      titulo: 'Guardar y usar',
      texto: 'Una **variable** es una caja con nombre. Guarda algo con `nombre=Neo` y mira lo que tiene con `echo $nombre`.',
      explicacion:
        'Para **guardar**, el nombre solo. Para **usar**, con `$` delante: «dame lo que hay dentro».\n\nEl nombre, sin acentos ni espacios y sin empezar por un número. En los `.bat` de Windows sería `%nombre%`.',
      comandoSugerido: 'nombre=Neo',
      solucion: { comandos: ['nombre=Neo', 'echo $nombre'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Variable guardada', t: 'ran', patron: r`^nombre=["']?Neo["']?$` },
          { nombre: 'Variable leída', t: 'ran', patron: r`^echo\s.*\$\{?nombre`, salida: 'Neo' },
        ],
      },
    },
    {
      id: 'm14-t2',
      titulo: 'Ni un espacio',
      texto: 'Prueba a ponerle espacios al igual: `nave = Logos`. Después, hazlo bien, y con comillas porque el valor tiene espacios: `nave="La Logos"`. Compruébalo con `echo $nave`.',
      explicacion:
        'Con espacios, bash creyó que `nave` era una **orden**. El `=` va pegado por los dos lados.\n\nSi el valor lleva espacios, entre comillas. Si no, bash se queda con la primera palabra y toma la segunda por otra orden.',
      comandoSugerido: 'nave="La Logos"',
      solucion: { comandos: ['nave = Logos', 'nave="La Logos"', 'echo $nave'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Con espacios, falla', t: 'ran', patron: r`^nave\s+=`, salida: 'no se encontró' },
          { nombre: 'Pegado, funciona', t: 'ran', patron: r`^nave=["']La Logos["']$` },
          { nombre: 'Valor completo', t: 'ran', patron: r`^echo\s.*\$\{?nave`, salida: 'La Logos' },
        ],
      },
    },
    {
      id: 'm14-t3',
      titulo: 'Las que ya existen',
      texto: 'Linux trae variables hechas, en mayúsculas. Mira tres en una sola línea: `echo $HOME ; echo $PWD ; echo $PATH`.',
      explicacion:
        '- `$HOME`: tu carpeta personal.\n- `$PWD`: el directorio en el que estás.\n- `$PATH`: la lista de carpetas donde bash **busca los programas**, separadas por dos puntos.\n\nTu directorio no está en `$PATH`. Por eso a tus scripts hay que llamarlos con `./`.',
      comandoSugerido: 'echo $HOME ; echo $PWD ; echo $PATH',
      validador: {
        t: 'all',
        items: [
          { nombre: '$HOME', t: 'ran', patron: r`echo\s.*\$\{?HOME`, salida: '/home/neo' },
          { nombre: '$PWD', t: 'ran', patron: r`echo\s.*\$\{?PWD`, salida: '/home/neo/Traductor' },
          { nombre: '$PATH', t: 'ran', patron: r`echo\s.*\$\{?PATH`, salida: '/usr/bin' },
        ],
      },
    },
    {
      id: 'm14-t4',
      titulo: 'read: preguntar',
      texto: '`read` espera a que alguien escriba y lo guarda en una variable. Escribe `read ciudad`, contesta `Zion` y pulsa Intro. Después, `echo $ciudad`.',
      explicacion: 'Se ha quedado callado, esperando. No estaba colgado: te estaba escuchando.\n\nAquí va el nombre **sin** `$`, porque estás guardando, no usando.',
      comandoSugerido: 'read ciudad',
      solucion: { comandos: ['read ciudad', 'echo $ciudad'], respuestas: ['Zion'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Pregunta', t: 'ran', patron: r`^read\s+ciudad$` },
          { nombre: 'Respuesta guardada', t: 'ran', patron: r`^echo\s.*\$\{?ciudad`, salida: r`\w` },
        ],
      },
    },
    {
      id: 'm14-t5',
      titulo: 'read -p, en un script',
      texto: 'Con `-p` puedes hacer la pregunta en la misma línea. Crea `pregunta.sh` con `nano`:\n```\n#!/bin/bash\nread -p "¿Cómo te llamas? " nombre\necho "Hola, $nombre"\n```\nEjecútalo con `bash pregunta.sh`.',
      explicacion:
        'Un programa que pregunta y contesta. Fíjate en el espacio que hay antes de cerrar las comillas: sin él, la respuesta saldría pegada a la pregunta.\n\nDentro de comillas dobles, `$nombre` se cambia por su valor. Con comillas **simples**, no: saldría `$nombre` tal cual.',
      comandoSugerido: 'nano pregunta.sh',
      solucion: { comandos: ['nano pregunta.sh', 'bash pregunta.sh'], ficheros: { [`${T}/pregunta.sh`]: PREGUNTA }, respuestas: ['Neo'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'El script pregunta y saluda', t: 'script', ruta: `${T}/pregunta.sh`, casos: [{ stdin: ['Trinity'], salidaEsperada: ['Hola, Trinity'], modo: 'contiene' }] },
          { nombre: 'Ejecutado', t: 'ran', patron: r`^(bash\s+|\./)pregunta\.sh$`, salida: 'Hola, ' },
        ],
      },
    },
    {
      id: 'm14-t6',
      titulo: '$1, $2… parámetros',
      texto: 'También puedes darle los datos al llamarlo. Mira cómo está hecho con `cat params.sh` y ejecútalo con dos: `./params.sh Zion "La Logos"`.',
      explicacion:
        '- `$1`, `$2`…: lo que has escrito detrás, por orden. Las comillas hacen que dos palabras sean **un solo** parámetro.\n- `$0`: el nombre del propio script.\n- `$#`: cuántos hay.\n- `$@` y `$*`: todos.\n\nA partir del décimo hacen falta llaves: `${10}`.',
      comandoSugerido: './params.sh Zion "La Logos"',
      solucion: { comandos: ['cat params.sh', './params.sh Zion "La Logos"'] },
      validador: { t: 'ran', patron: r`^(bash\s+|\./)params\.sh\s`, salida: r`Segundo: \S+[\s\S]*En total: 2` },
    },
    {
      id: 'm14-t7',
      titulo: '$? ¿ha ido bien?',
      texto: 'Cada orden deja una nota al terminar, y se lee en `$?`. Escribe `cat menu.txt`, y luego `echo $?`. Repítelo con un fichero que no existe: `cat postre.txt` y `echo $?`.',
      explicacion:
        '**0** es que ha ido bien. Cualquier otro número es que algo ha fallado. Pregunta enseguida: la siguiente orden borra la nota y pone la suya.\n\nHay más: `$$` es el PID de tu shell y `$_`, lo último que escribiste en la orden anterior.',
      comandoSugerido: 'echo $?',
      solucion: { comandos: ['cat menu.txt', 'echo $?', 'cat postre.txt', 'echo $?'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Un cero', t: 'ran', patron: r`echo\s.*\$\?`, salida: r`^0$` },
          { nombre: 'Un fallo', t: 'ran', patron: r`echo\s.*\$\?`, salida: r`^[1-9]\d*$` },
        ],
      },
    },
    {
      id: 'm14-t8',
      titulo: 'Listas',
      texto: 'Una variable puede guardar varias cosas, entre paréntesis: `colores=(rojo verde azul)`. Mira la primera con `echo ${colores[0]}` y todas con `echo ${colores[@]}`.',
      explicacion: 'Se cuentan **desde cero**: la primera es la 0 y la tercera, la 2. Y hacen falta las llaves.\n\nComo siempre, sin espacios alrededor del `=` y sin `$` al guardar. Listo para los retos.',
      comandoSugerido: 'colores=(rojo verde azul)',
      solucion: { comandos: ['colores=(rojo verde azul)', 'echo ${colores[0]}', 'echo ${colores[@]}'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Lista creada', t: 'ran', patron: r`^colores=\(.+\)$` },
          { nombre: 'El primero', t: 'ran', patron: r`echo\s.*\$\{colores\[0\]\}`, salida: r`^rojo$` },
          { nombre: 'Todos', t: 'ran', patron: r`echo\s.*\$\{colores\[[@*]\]\}`, salida: r`^rojo verde azul$` },
        ],
      },
    },
  ],
  retos: [
    {
      id: 'm14-r1',
      titulo: 'El revisor',
      enunciado: 'Escribe `revisor.sh`. Pregunta el **nombre** y después el **destino**, y contesta con una frase exactamente así, con los datos que le den:\n```\nTrinity viaja a Zion\n```',
      validador: {
        t: 'script',
        ruta: `${T}/revisor.sh`,
        casos: [
          { stdin: ['Trinity', 'Zion'], salidaEsperada: ['Trinity viaja a Zion'], modo: 'contiene' },
          { stdin: ['Mouse', 'La Logos'], salidaEsperada: ['Mouse viaja a La Logos'], modo: 'contiene' },
        ],
      },
      pista1: 'Dos `read`, cada uno con su variable, y un `echo` que use las dos. Primero el nombre.',
      pista2: 'Dentro de `revisor.sh`:\n```\n#!/bin/bash\nread -p "Nombre: " nombre\nread -p "Destino: " destino\necho "$nombre viaja a $destino"\n```',
      solucion: { comandos: ['nano revisor.sh'], ficheros: { [`${T}/revisor.sh`]: texto('#!/bin/bash', 'read -p "Nombre: " nombre', 'read -p "Destino: " destino', 'echo "$nombre viaja a $destino"') } },
    },
    {
      id: 'm14-r2',
      titulo: 'Tren averiado',
      enunciado: '`tren.sh` debería decir `Tren con destino Zion`. Arréglalo cambiando **lo mínimo**.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'El tren sabe adónde va', t: 'script', ruta: `${T}/tren.sh`, casos: [{ salidaEsperada: ['Tren con destino Zion'], modo: 'igual' }] },
          { nombre: 'Sigue usando la variable', t: 'fs', asserts: [{ contenido: `${T}/tren.sh`, regex: r`\n\s*destino=["']?Zion["']?\s*\n[\s\S]*\$\{?destino` }] },
        ],
      },
      pista1: 'Ejecútalo y lee el error: cree que `destino` es una orden. ¿Qué le sobra a esa línea?',
      pista2: 'Escribe `nano tren.sh` y deja la línea 2 así: `destino=Zion`.',
      solucion: { comandos: ['bash tren.sh', 'nano tren.sh', 'bash tren.sh'], ficheros: { [`${T}/tren.sh`]: texto('#!/bin/bash', 'destino=Zion', 'echo "Tren con destino $destino"') } },
    },
    {
      id: 'm14-r3',
      titulo: 'Sin preguntar',
      enunciado: 'Escribe `ficha.sh`, que recibe **dos parámetros**, un nombre y una nave, y no pregunta nada. Con `./ficha.sh Apoc Logos` tiene que decir:\n```\nTripulante: Apoc\nNave: Logos\nDatos recibidos: 2\n```\nEl número tiene que ser el de parámetros de verdad.',
      validador: {
        t: 'script',
        ruta: `${T}/ficha.sh`,
        casos: [
          { args: ['Apoc', 'Logos'], salidaEsperada: ['Tripulante: Apoc', 'Nave: Logos', 'Datos recibidos: 2'], modo: 'igual' },
          { args: ['Switch', 'Osiris', 'sobra'], salidaEsperada: ['Tripulante: Switch', 'Nave: Osiris', 'Datos recibidos: 3'], modo: 'igual' },
        ],
      },
      pista1: 'Tres `echo`. Los dos primeros usan `$1` y `$2`. Para el tercero hay una variable que cuenta los parámetros.',
      pista2: 'Dentro de `ficha.sh`:\n```\n#!/bin/bash\necho "Tripulante: $1"\necho "Nave: $2"\necho "Datos recibidos: $#"\n```',
      solucion: { comandos: ['nano ficha.sh'], ficheros: { [`${T}/ficha.sh`]: texto('#!/bin/bash', 'echo "Tripulante: $1"', 'echo "Nave: $2"', 'echo "Datos recibidos: $#"') } },
    },
    {
      id: 'm14-r4',
      titulo: 'Fábrica de carpetas',
      enunciado: 'Escribe `nueva.sh`. Recibe un nombre como parámetro y crea un directorio que se llame así. Dentro, `leeme.txt` con el texto `Carpeta de` y ese mismo nombre. Con `Sati`:\n```\nCarpeta de Sati\n```',
      validador: {
        t: 'script',
        ruta: `${T}/nueva.sh`,
        casos: [
          { args: ['Sati'], salidaEsperada: [], modo: 'contiene', efectosFs: [{ contenido: `${T}/Sati/leeme.txt`, regex: r`^Carpeta de Sati\n$` }] },
          { args: ['Zion'], salidaEsperada: [], modo: 'contiene', efectosFs: [{ contenido: `${T}/Zion/leeme.txt`, regex: r`^Carpeta de Zion\n$` }] },
        ],
      },
      pista1: 'Una variable vale en cualquier sitio, también dentro de una ruta: `$1/leeme.txt`.',
      pista2: 'Dentro de `nueva.sh`:\n```\n#!/bin/bash\nmkdir "$1"\necho "Carpeta de $1" > "$1/leeme.txt"\n```',
      solucion: { comandos: ['nano nueva.sh'], ficheros: { [`${T}/nueva.sh`]: texto('#!/bin/bash', 'mkdir "$1"', 'echo "Carpeta de $1" > "$1/leeme.txt"') } },
    },
    {
      id: 'm14-r5',
      titulo: 'Paradas',
      enunciado: 'Escribe `linea.sh` con una lista `paradas` de tres nombres: `Mobil`, `Adams` y `Zion`. Tiene que decir la **última** y después **todas**:\n```\nFin de línea: Zion\nRecorrido: Mobil Adams Zion\n```',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Lista creada', t: 'fs', asserts: [{ contenido: `${T}/linea.sh`, regex: r`\n\s*paradas=\(\s*["']?Mobil["']?\s+["']?Adams["']?\s+["']?Zion["']?\s*\)` }] },
          { nombre: 'Las dos frases', t: 'script', ruta: `${T}/linea.sh`, casos: [{ salidaEsperada: ['Fin de línea: Zion', 'Recorrido: Mobil Adams Zion'], modo: 'igual' }] },
          { nombre: 'Leídas de la lista', t: 'fs', asserts: [{ contenido: `${T}/linea.sh`, regex: r`\$\{paradas\[` }] },
        ],
      },
      pista1: 'Se cuenta desde cero, así que la tercera es la número 2. Para todas, la arroba. Y las llaves.',
      pista2: 'Dentro de `linea.sh`:\n```\n#!/bin/bash\nparadas=(Mobil Adams Zion)\necho "Fin de línea: ${paradas[2]}"\necho "Recorrido: ${paradas[@]}"\n```',
      solucion: { comandos: ['nano linea.sh'], ficheros: { [`${T}/linea.sh`]: texto('#!/bin/bash', 'paradas=(Mobil Adams Zion)', 'echo "Fin de línea: ${paradas[2]}"', 'echo "Recorrido: ${paradas[@]}"') } },
    },
    {
      id: 'm14-r6',
      titulo: 'Jefe: la mudanza de Sati',
      jefe: true,
      enunciado:
        'Sati quiere un sitio propio. Escribe `mudanza.sh`:\n1. Recibe **un parámetro**: el fichero que hay que llevarse.\n2. **Pregunta** a qué directorio.\n3. Crea ese directorio y **copia** dentro el fichero.\n4. Dice, con los datos de cada caso y **en este orden**:\n```\nCopiado menu.txt en Casa\nCódigo: 0\nOrigen: /home/neo/Traductor\n```\nEl código es el resultado de la **copia**, y el origen, el directorio en el que estás.',
      validador: {
        t: 'all',
        items: [
          {
            nombre: 'Copia hecha',
            t: 'script',
            ruta: `${T}/mudanza.sh`,
            casos: [{ args: ['menu.txt'], stdin: ['Casa'], salidaEsperada: ['Copiado menu.txt en Casa', 'Origen: /home/neo/Traductor'], modo: 'contiene', efectosFs: [{ contenido: `${T}/Casa/menu.txt`, contiene: 'Otro filete' }, { existe: `${T}/menu.txt` }] }],
          },
          {
            nombre: 'Código de la copia',
            t: 'script',
            ruta: `${T}/mudanza.sh`,
            casos: [
              { args: ['menu.txt'], stdin: ['Casa'], salidaEsperada: ['Código: 0'], modo: 'contiene' },
              { args: ['nada.txt'], stdin: ['Casa'], salidaEsperada: ['Código: 1'], modo: 'contiene' },
            ],
          },
          { nombre: 'Vale para otros datos', t: 'script', ruta: `${T}/mudanza.sh`, casos: [{ args: ['tren.sh'], stdin: ['Vias'], salidaEsperada: ['Copiado tren.sh en Vias', 'Código: 0'], modo: 'contiene', efectosFs: [{ existe: `${T}/Vias/tren.sh` }] }] },
        ],
      },
      pista1: '`$?` cambia con cada orden, también con `echo`. Justo después de `cp`, guárdalo en una variable tuya y úsala más tarde.',
      pista2: 'Dentro de `mudanza.sh`:\n```\n#!/bin/bash\nread -p "¿Adónde? " sitio\nmkdir -p "$sitio"\ncp "$1" "$sitio"\ncodigo=$?\necho "Copiado $1 en $sitio"\necho "Código: $codigo"\necho "Origen: $PWD"\n```',
      solucion: {
        comandos: ['nano mudanza.sh', 'bash mudanza.sh menu.txt'],
        ficheros: { [`${T}/mudanza.sh`]: texto('#!/bin/bash', 'read -p "¿Adónde? " sitio', 'mkdir -p "$sitio"', 'cp "$1" "$sitio"', 'codigo=$?', 'echo "Copiado $1 en $sitio"', 'echo "Código: $codigo"', 'echo "Origen: $PWD"') },
        respuestas: ['Casa'],
      },
    },
  ],
};
