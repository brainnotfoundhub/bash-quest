import { conGente, texto } from './sistema';
import { type MissionDef, r } from './types';

const P = '/home/neo/Puertas';
const EDAD = texto('#!/bin/bash', 'read -p "¿Cuántos años tienes? " edad', 'if [ $edad -ge 18 ]', 'then', '  echo "Puedes pasar"', 'else', '  echo "Vuelve en unos años"', 'fi');
const TRES = texto('#!/bin/bash', 'if [ $1 -lt 10 ]', 'then', '  echo Frío', 'elif [ $1 -lt 25 ]', 'then', '  echo Bien', 'else', '  echo Calor', 'fi');
const MENU = texto('#!/bin/bash', 'echo "1 Dónde estoy"', 'echo "2 Quién soy"', 'read opcion', 'case $opcion in', '1) pwd ;;', '2) whoami ;;', '*) echo "No existe esa opción" ;;', 'esac');

// Misión 16 · Decisiones
export const m16: MissionDef = {
  id: 'm16',
  numero: 16,
  titulo: 'Decisiones',
  introduccion: 'Dos puertas y ningún manual. Aprende a preguntar cómo están las cosas y a que tu script elija un camino u otro.',
  comandosNuevos: ['test', '[ ]', '-lt -gt -eq', '-e -f -d', '= != -z -n', 'true', 'false', 'if', 'else', 'elif', 'case', 'exit'],
  cwdInicial: P,
  baseFs: conGente(
    {
      Puertas: {
        'llave.txt': texto('Abre la puerta de la izquierda.'),
        'vacio.txt': '',
        Izquierda: {},
        'secreto.txt': { contenido: texto('Smith estuvo aquí.'), modo: 0o600, dueno: 'root' },
        'guardia.sh': texto('#!/bin/bash', 'if [ $1 -gt 5]', 'then', '  echo "Demasiados"', 'fi', 'echo "Fin del turno"'),
      },
    },
    {},
  ),
  tutorial: [
    {
      id: 'm16-t1',
      titulo: 'test y [ ]',
      texto: '`test` comprueba algo y no dice nada: la respuesta está en `$?`. Escribe `test 5 -gt 3 ; echo $?`. Y ahora con corchetes, que es lo mismo: `[ 5 -gt 9 ] ; echo $?`.',
      explicacion:
        '**0 es verdadero** y 1 es falso. Suena al revés, pero ya lo conocías: 0 significa «sin errores».\n\nLos corchetes llevan **espacio por dentro**, a los dos lados. `[5 -gt 9]` no funciona.',
      comandoSugerido: 'test 5 -gt 3 ; echo $?',
      solucion: { comandos: ['test 5 -gt 3 ; echo $?', '[ 5 -gt 9 ] ; echo $?'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Verdadero, con test', t: 'ran', patron: r`^test\s.*echo\s+\$\?$`, salida: r`^0$` },
          { nombre: 'Falso, con corchetes', t: 'ran', patron: r`^\[\s.*\s\]\s*;\s*echo\s+\$\?$`, salida: r`^1$` },
        ],
      },
    },
    {
      id: 'm16-t2',
      titulo: 'Comparar números',
      informativo: true,
      texto:
        'Para comparar **números** se usan letras, que vienen del inglés:\n- `-eq`: igual. `-ne`: distinto.\n- `-lt`: menor. `-le`: menor o igual.\n- `-gt`: mayor. `-ge`: mayor o igual.\n\n¿Y por qué no `<` y `>`? Porque ya están ocupados: sirven para **leer y escribir ficheros**. Si escribes `[ 5 > 3 ]`, te encontrarás con un fichero nuevo que se llama `3`.',
    },
    {
      id: 'm16-t3',
      titulo: 'Preguntar por ficheros',
      texto: '¿Existe la llave? `[ -e llave.txt ] ; echo $?`. ¿Y `Izquierda` es un directorio? `[ -d Izquierda ] ; echo $?`.',
      explicacion:
        'Dos ceros: sí y sí. Las más usadas:\n- `-e` existe, `-f` es un fichero, `-d` es un directorio.\n- `-s` no está vacío.\n- `-r`, `-w`, `-x`: puedo leerlo, escribirlo, ejecutarlo.\n- `-O` es mío, `-G` es de mi grupo.\n- `a -nt b`: `a` es más nuevo que `b`. Con `-ot`, más viejo.',
      comandoSugerido: '[ -e llave.txt ] ; echo $?',
      solucion: { comandos: ['[ -e llave.txt ] ; echo $?', '[ -d Izquierda ] ; echo $?'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'La llave existe', t: 'ran', patron: r`(\[|test)\s+-[ef]\s+llave\.txt.*echo\s+\$\?$`, salida: r`^0$` },
          { nombre: 'Es un directorio', t: 'ran', patron: r`(\[|test)\s+-d\s+Izquierda/?.*echo\s+\$\?$`, salida: r`^0$` },
        ],
      },
    },
    {
      id: 'm16-t4',
      titulo: 'Comparar textos',
      texto: 'Los **textos** sí van con símbolos: `=` igual y `!=` distinto. Guarda `nombre=Neo` y pregunta: `[ "$nombre" = "Neo" ] ; echo $?`.',
      explicacion:
        'Aquí el `=` lleva **espacios** a los lados, porque compara. Sin espacios, guarda.\n\nPon siempre la variable entre comillas: si estuviera vacía, sin comillas daría un error.\n\nY dos más: `-z "$x"` es verdadero si está **vacía**; `-n "$x"`, si tiene algo.',
      comandoSugerido: '[ "$nombre" = "Neo" ] ; echo $?',
      solucion: { comandos: ['nombre=Neo', '[ "$nombre" = "Neo" ] ; echo $?'] },
      validador: { t: 'ran', patron: r`(\[|test)\s+"?\$nombre"?\s+=\s+"?Neo"?.*echo\s+\$\?$`, salida: r`^0$` },
    },
    {
      id: 'm16-t5',
      titulo: 'if … then … else',
      texto: 'Con `if`, el script elige. Crea `edad.sh` y pruébalo con `bash edad.sh`:\n```\n#!/bin/bash\nread -p "¿Cuántos años tienes? " edad\nif [ $edad -ge 18 ]\nthen\n  echo "Puedes pasar"\nelse\n  echo "Vuelve en unos años"\nfi\n```',
      explicacion:
        '**Si** se cumple, hace lo que hay tras `then`; **si no**, lo que hay tras `else`. Y se cierra con `fi`, que es `if` del revés.\n\nEl `else` es **opcional**. El espacio al principio de las líneas también, pero ayuda mucho a leer.',
      comandoSugerido: 'nano edad.sh',
      solucion: { comandos: ['nano edad.sh', 'bash edad.sh'], ficheros: { [`${P}/edad.sh`]: EDAD }, respuestas: ['15'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Decide bien', t: 'script', ruta: `${P}/edad.sh`, casos: [{ stdin: ['18'], salidaEsperada: ['Puedes pasar'], modo: 'contiene' }, { stdin: ['17'], salidaEsperada: ['Vuelve en unos'], modo: 'contiene' }] },
          { nombre: 'Ejecutado', t: 'ran', patron: r`^(bash\s+|\./)edad\.sh$` },
        ],
      },
    },
    {
      id: 'm16-t6',
      titulo: 'elif: más caminos',
      texto: 'Si hay más de dos posibilidades, `elif`. Crea `clima.sh` y ejecútalo con `bash clima.sh 20`:\n```\n#!/bin/bash\nif [ $1 -lt 10 ]\nthen\n  echo Frío\nelif [ $1 -lt 25 ]\nthen\n  echo Bien\nelse\n  echo Calor\nfi\n```',
      explicacion: 'Se miran **por orden** y gana la primera que se cumple. Con 5 también es verdad que es menor que 25, pero ya se ha quedado en `Frío` y no sigue mirando.\n\nCada `elif` lleva su `then`. El `fi`, uno solo, al final.',
      comandoSugerido: 'nano clima.sh',
      solucion: { comandos: ['nano clima.sh', 'bash clima.sh 20'], ficheros: { [`${P}/clima.sh`]: TRES } },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Los tres caminos', t: 'script', ruta: `${P}/clima.sh`, casos: [{ args: ['5'], salidaEsperada: ['Frío'], modo: 'igual' }, { args: ['20'], salidaEsperada: ['Bien'], modo: 'igual' }, { args: ['30'], salidaEsperada: ['Calor'], modo: 'igual' }] },
          { nombre: 'Ejecutado', t: 'ran', patron: r`^(bash\s+|\./)clima\.sh\s+\d+$` },
        ],
      },
    },
    {
      id: 'm16-t7',
      titulo: 'case: un menú',
      texto: 'Para elegir entre valores concretos, `case` queda más limpio. Crea `menu.sh` y pruébalo:\n```\n#!/bin/bash\necho "1 Dónde estoy"\necho "2 Quién soy"\nread opcion\ncase $opcion in\n1) pwd ;;\n2) whoami ;;\n*) echo "No existe esa opción" ;;\nesac\n```',
      explicacion:
        'Cada opción acaba en `)` y se cierra con **dos** puntos y coma. El `*` del final es «cualquier otra cosa». Y termina con `esac`, `case` del revés. Hay un patrón.\n\nTambién valen los rangos: `[1-9])` es una cifra del 1 al 9.',
      comandoSugerido: 'nano menu.sh',
      solucion: { comandos: ['nano menu.sh', 'bash menu.sh'], ficheros: { [`${P}/menu.sh`]: MENU }, respuestas: ['2'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Las opciones funcionan', t: 'script', ruta: `${P}/menu.sh`, casos: [{ stdin: ['1'], salidaEsperada: [P], modo: 'contiene' }, { stdin: ['2'], salidaEsperada: ['neo'], modo: 'contiene' }, { stdin: ['7'], salidaEsperada: ['No existe'], modo: 'contiene' }] },
          { nombre: 'Ejecutado', t: 'ran', patron: r`^(bash\s+|\./)menu\.sh$` },
        ],
      },
    },
    {
      id: 'm16-t8',
      titulo: 'true, false y exit',
      texto: 'Hay dos órdenes que solo sirven para decir sí o no. Escribe `true ; echo $?` y `false ; echo $?`.',
      explicacion:
        'No hacen nada más. Ya verás para qué sirven cuando algo tenga que repetirse **siempre**.\n\nTus scripts también pueden contestar: `exit 0` termina diciendo que ha ido bien y `exit 1`, que no. Todo lo que haya detrás de un `exit` ya no se ejecuta. Listo para los retos.',
      comandoSugerido: 'true ; echo $?',
      solucion: { comandos: ['true ; echo $?', 'false ; echo $?'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Sí', t: 'ran', patron: r`^true\s*;\s*echo\s+\$\?$`, salida: r`^0$` },
          { nombre: 'No', t: 'ran', patron: r`^false\s*;\s*echo\s+\$\?$`, salida: r`^1$` },
        ],
      },
    },
  ],
  retos: [
    {
      id: 'm16-r1',
      titulo: '¿Hay llave?',
      enunciado: 'Escribe `mirar.sh`. Recibe un nombre como parámetro. Si **existe**, dice `Existe`; si no, `No existe`.',
      validador: {
        t: 'script',
        ruta: `${P}/mirar.sh`,
        casos: [
          { args: ['llave.txt'], salidaEsperada: ['Existe'], modo: 'igual' },
          { args: ['cuchara.txt'], salidaEsperada: ['No existe'], modo: 'igual' },
          { args: ['Izquierda'], salidaEsperada: ['Existe'], modo: 'igual' },
        ],
      },
      pista1: 'Un `if` con su `else`. La pregunta es `-e`, que vale para ficheros y directorios, y el nombre es `$1`.',
      pista2: 'Dentro de `mirar.sh`:\n```\n#!/bin/bash\nif [ -e "$1" ]\nthen\n  echo "Existe"\nelse\n  echo "No existe"\nfi\n```',
      solucion: { comandos: ['nano mirar.sh'], ficheros: { [`${P}/mirar.sh`]: texto('#!/bin/bash', 'if [ -e "$1" ]', 'then', '  echo "Existe"', 'else', '  echo "No existe"', 'fi') } },
    },
    {
      id: 'm16-r2',
      titulo: 'Guardia dormido',
      enunciado: '`guardia.sh` avisa si vienen más de 5. Pruébalo con `bash guardia.sh 9`: algo falla. Arréglalo, cambiando **lo mínimo**.',
      validador: {
        t: 'script',
        ruta: `${P}/guardia.sh`,
        casos: [
          { args: ['9'], salidaEsperada: ['Demasiados', 'Fin del turno'], modo: 'igual' },
          { args: ['5'], salidaEsperada: ['Fin del turno'], modo: 'igual' },
        ],
      },
      pista1: 'El error habla de un `]` que falta, y tú lo estás viendo. Mira lo que tiene pegado.',
      pista2: 'En la línea 2, separa el corchete del cierre: `if [ $1 -gt 5 ]`.',
      solucion: { comandos: ['bash guardia.sh 9', 'nano guardia.sh'], ficheros: { [`${P}/guardia.sh`]: texto('#!/bin/bash', 'if [ $1 -gt 5 ]', 'then', '  echo "Demasiados"', 'fi', 'echo "Fin del turno"') } },
    },
    {
      id: 'm16-r3',
      titulo: 'La contraseña',
      enunciado: 'Escribe `clave.sh`. Pregunta la contraseña:\n- Si no escriben **nada**, dice `Escribe algo`.\n- Si es `cuchara`, dice `Adelante`.\n- Con cualquier otra cosa, dice `Fuera`.',
      validador: {
        t: 'script',
        ruta: `${P}/clave.sh`,
        casos: [
          { stdin: [''], salidaEsperada: ['Escribe algo'], modo: 'contiene', noContiene: ['Fuera', 'Adelante', 'error'] },
          { stdin: ['cuchara'], salidaEsperada: ['Adelante'], modo: 'contiene', noContiene: ['Fuera'] },
          { stdin: ['tenedor'], salidaEsperada: ['Fuera'], modo: 'contiene', noContiene: ['Adelante'] },
        ],
      },
      pista1: 'Tres caminos: `if`, `elif` y `else`. Empieza preguntando si está vacía, y pon la variable entre comillas.',
      pista2: 'Dentro de `clave.sh`:\n```\n#!/bin/bash\nread -p "Contraseña: " c\nif [ -z "$c" ]\nthen\n  echo "Escribe algo"\nelif [ "$c" = "cuchara" ]\nthen\n  echo "Adelante"\nelse\n  echo "Fuera"\nfi\n```',
      solucion: { comandos: ['nano clave.sh'], ficheros: { [`${P}/clave.sh`]: texto('#!/bin/bash', 'read -p "Contraseña: " c', 'if [ -z "$c" ]', 'then', '  echo "Escribe algo"', 'elif [ "$c" = "cuchara" ]', 'then', '  echo "Adelante"', 'else', '  echo "Fuera"', 'fi') } },
    },
    {
      id: 'm16-r4',
      titulo: 'Inspector de ficheros',
      enunciado: 'Escribe `inspector.sh`, que recibe un nombre y dice **una** de estas cosas:\n- `Directorio`, si lo es.\n- `Vacío`, si es un fichero sin nada dentro.\n- `Con datos`, si es un fichero con algo.\n- `Nada`, si no existe.',
      validador: {
        t: 'script',
        ruta: `${P}/inspector.sh`,
        casos: [
          { args: ['Izquierda'], salidaEsperada: ['Directorio'], modo: 'igual' },
          { args: ['vacio.txt'], salidaEsperada: ['Vacío'], modo: 'igual' },
          { args: ['llave.txt'], salidaEsperada: ['Con datos'], modo: 'igual' },
          { args: ['cuchara'], salidaEsperada: ['Nada'], modo: 'igual' },
        ],
      },
      pista1: 'El orden importa. Primero `-d`. Después `-s`, que es verdadero si tiene algo. Si solo existe, está vacío.',
      pista2: 'Dentro de `inspector.sh`:\n```\n#!/bin/bash\nif [ -d "$1" ]\nthen\n  echo "Directorio"\nelif [ -s "$1" ]\nthen\n  echo "Con datos"\nelif [ -e "$1" ]\nthen\n  echo "Vacío"\nelse\n  echo "Nada"\nfi\n```',
      solucion: { comandos: ['nano inspector.sh'], ficheros: { [`${P}/inspector.sh`]: texto('#!/bin/bash', 'if [ -d "$1" ]', 'then', '  echo "Directorio"', 'elif [ -s "$1" ]', 'then', '  echo "Con datos"', 'elif [ -e "$1" ]', 'then', '  echo "Vacío"', 'else', '  echo "Nada"', 'fi') } },
    },
    {
      id: 'm16-r5',
      titulo: 'Andén correcto',
      enunciado: 'Escribe `anden.sh` con `case`. Recibe un parámetro:\n- Una cifra del **1 al 5**: `Tren a Zion`.\n- Una cifra del **6 al 9**: `Tren a Mobil`.\n- Cualquier otra cosa: `Andén cerrado`.',
      validador: {
        t: 'all',
        items: [
          {
            nombre: 'Cada andén, su tren',
            t: 'script',
            ruta: `${P}/anden.sh`,
            casos: [
              { args: ['1'], salidaEsperada: ['Tren a Zion'], modo: 'igual' },
              { args: ['5'], salidaEsperada: ['Tren a Zion'], modo: 'igual' },
              { args: ['8'], salidaEsperada: ['Tren a Mobil'], modo: 'igual' },
              { args: ['0'], salidaEsperada: ['Andén cerrado'], modo: 'igual' },
              { args: ['x'], salidaEsperada: ['Andén cerrado'], modo: 'igual' },
            ],
          },
          { nombre: 'Hecho con case', t: 'fs', asserts: [{ contenido: `${P}/anden.sh`, regex: r`\bcase\b[\s\S]*\besac\b` }] },
        ],
      },
      pista1: 'Usa rangos entre corchetes y deja el `*` para el final. Cada opción se cierra con `;;`.',
      pista2: 'Dentro de `anden.sh`:\n```\n#!/bin/bash\ncase $1 in\n[1-5]) echo "Tren a Zion" ;;\n[6-9]) echo "Tren a Mobil" ;;\n*) echo "Andén cerrado" ;;\nesac\n```',
      solucion: { comandos: ['nano anden.sh'], ficheros: { [`${P}/anden.sh`]: texto('#!/bin/bash', 'case $1 in', '[1-5]) echo "Tren a Zion" ;;', '[6-9]) echo "Tren a Mobil" ;;', '*) echo "Andén cerrado" ;;', 'esac') } },
    },
    {
      id: 'm16-r6',
      titulo: 'Jefe: dos puertas',
      jefe: true,
      enunciado:
        'Sati tiene que elegir. Escribe `elegir.sh`:\n1. Si no recibe **exactamente un parámetro**, dice `Uso: elegir.sh puerta` y termina con el código **1**.\n2. Si es `izquierda`, comprueba que existe `llave.txt`. Si está, dice `Sati se queda`; si no, `Falta la llave`.\n3. Si es `derecha`, dice `Smith gana`.\n4. Con cualquier otra cosa, dice `Esa puerta no existe`.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Un parámetro o nada', t: 'script', ruta: `${P}/elegir.sh`, casos: [{ args: [], salidaEsperada: ['Uso: elegir.sh puerta'], modo: 'igual' }, { args: ['izquierda', 'derecha'], salidaEsperada: ['Uso: elegir.sh puerta'], modo: 'igual' }] },
          { nombre: 'Termina con código 1', t: 'script', ruta: `${P}/elegir.sh`, casos: [{ args: ['; echo $?'], salidaEsperada: ['Uso: elegir.sh puerta', '1'], modo: 'igual' }] },
          {
            nombre: 'La izquierda, con y sin llave',
            t: 'script',
            ruta: `${P}/elegir.sh`,
            casos: [{ args: ['izquierda'], salidaEsperada: ['Sati se queda'], modo: 'igual' }, { args: ['izquierda ; mv llave.txt l ; ./elegir.sh izquierda || bash elegir.sh izquierda'], salidaEsperada: ['Sati se queda', 'Falta la llave'], modo: 'contiene' }],
          },
          { nombre: 'Las demás puertas', t: 'script', ruta: `${P}/elegir.sh`, casos: [{ args: ['derecha'], salidaEsperada: ['Smith gana'], modo: 'igual' }, { args: ['arriba'], salidaEsperada: ['Esa puerta no existe'], modo: 'igual' }] },
        ],
      },
      pista1: 'Primero un `if` con `$#` y un `exit 1`. Después, un `case`. Dentro de la opción `izquierda` cabe otro `if`, con su `fi`, antes de los `;;`.',
      pista2: 'Dentro de `elegir.sh`:\n```\n#!/bin/bash\nif [ $# -ne 1 ]\nthen\n  echo "Uso: elegir.sh puerta"\n  exit 1\nfi\ncase $1 in\nizquierda)\n  if [ -e llave.txt ]\n  then\n    echo "Sati se queda"\n  else\n    echo "Falta la llave"\n  fi ;;\nderecha) echo "Smith gana" ;;\n*) echo "Esa puerta no existe" ;;\nesac\n```',
      solucion: {
        comandos: ['nano elegir.sh', 'bash elegir.sh izquierda'],
        ficheros: {
          [`${P}/elegir.sh`]: texto('#!/bin/bash', 'if [ $# -ne 1 ]', 'then', '  echo "Uso: elegir.sh puerta"', '  exit 1', 'fi', 'case $1 in', 'izquierda)', '  if [ -e llave.txt ]', '  then', '    echo "Sati se queda"', '  else', '    echo "Falta la llave"', '  fi ;;', 'derecha) echo "Smith gana" ;;', '*) echo "Esa puerta no existe" ;;', 'esac'),
        },
      },
    },
  ],
};
