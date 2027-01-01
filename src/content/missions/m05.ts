import { conCasa, texto } from './sistema';
import { type MissionDef, r } from './types';

const PUESTOS = [
  ['Trinity', 'puesto1'],
  ['Apoc', 'puesto2'],
  ['Mouse', 'puesto3'],
  ['Cypher', 'puesto4'],
  ['Switch', 'puesto5'],
] as const;

/** Registro de conexiones: una por persona y día, y la señal del intruso a las 09:09. */
export const REGISTRO = texto(
  ...['27/12', '28/12', '29/12', '30/12'].flatMap((dia, d) => [
    ...PUESTOS.map(([quien, puesto], i) => `${dia} ${String(7 + ((i * 3 + d) % 12)).padStart(2, '0')}:${String((i * 17 + d * 23) % 60).padStart(2, '0')} ${puesto} ${quien} entrada`),
    `${dia} 09:09 puesto4 SENAL desconocida`,
    `${dia} 22:${String(10 + d * 7)} puesto3 Mouse error de clave`,
  ]),
);

// Misión 5 · Flujos
export const m05: MissionDef = {
  id: 'm05',
  numero: 5,
  titulo: 'Flujos',
  introduccion: 'El nombre del intruso está en el registro de conexiones, entre miles de líneas. No vas a leerlas: vas a hacer que hablen.',
  comandosNuevos: ['>', '>>', 'cat >', 'sort', '<', 'grep', 'grep -i', '|', 'who', 'find'],
  cwdInicial: '/home/neo/Registros',
  baseFs: conCasa(
    {
      Registros: {
        'tripulacion.txt': texto('Trinity', 'Neo', 'Mouse', 'Apoc', 'Morfeo', 'Switch', 'Tanque', 'Cypher'),
        'registro.txt': REGISTRO,
        'avisos.txt': texto('Error en el puesto 3', 'Todo en orden', 'error de lectura', 'Puerta abierta', 'ERROR: sin respuesta'),
      },
      Archivo: { '2025': { 'enero.log': texto('Sin novedad.'), 'senal.txt': texto('Frecuencia: 909') }, '2026': { 'diciembre.log': texto('Señal repetida.'), Copias: { 'Senal.TXT': texto('Copia de la señal') } }, 'indice.txt': texto('Índice') },
    },
    { run: { conectados: texto('trinity tty1 2026-12-31 08:12', 'neo pts/0 2026-12-31 09:00', 'cypher tty3 2026-12-31 09:09', 'morfeo tty2 2026-12-31 07:45') } },
  ),
  tutorial: [
    {
      id: 'm05-t0',
      titulo: 'Entradas y salidas',
      informativo: true,
      texto:
        'Cada orden tiene una **entrada**, de donde lee, y una **salida**, donde escribe. Si no dices nada, la entrada es el teclado y la salida es la pantalla.\n\nHoy vas a cambiarlas de sitio: guardar la salida en un fichero, leer de un fichero y **conectar** unas órdenes con otras. Los signos son los mismos que en CMD: `>`, `>>`, `<` y `|`.',
    },
    {
      id: 'm05-t1',
      titulo: '>',
      texto: '`>` manda la salida a un **fichero** en vez de a la pantalla. Escribe `ls > lista.txt` y mira el resultado con `cat lista.txt`.',
      explicacion:
        '`ls` no ha enseñado nada, porque su salida fue al fichero. Fíjate en que `lista.txt` se incluye a sí misma: bash crea el fichero **antes** de lanzar la orden.\n\nY cuidado: si el fichero ya existía, `>` **borra lo que tenía**.',
      comandoSugerido: 'ls > lista.txt',
      solucion: { comandos: ['ls > lista.txt', 'cat lista.txt'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Lista guardada', t: 'fs', asserts: [{ contenido: '/home/neo/Registros/lista.txt', contiene: 'registro.txt' }] },
          { nombre: 'Lista leída', t: 'ran', patron: r`^(cat|more)\s.*lista\.txt$`, salida: r`registro\.txt` },
        ],
      },
    },
    {
      id: 'm05-t2',
      titulo: '>>',
      texto: '`>>` **añade** al final sin borrar lo que había. Escribe `echo Fin >> lista.txt` y compruébalo con `cat lista.txt`.',
      explicacion: 'La lista sigue entera y `Fin` está en la última línea. Dos flechas añaden; una, sustituye. Confundirlas es la forma más rápida de perder un fichero.',
      comandoSugerido: 'echo Fin >> lista.txt',
      solucion: { comandos: ['echo Fin >> lista.txt', 'cat lista.txt'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Línea añadida al final', t: 'fs', asserts: [{ contenido: '/home/neo/Registros/lista.txt', regex: r`registro\.txt[\s\S]*\nFin\n$` }] },
          { nombre: 'Comprobado', t: 'ran', patron: r`^(cat|more)\s.*lista\.txt$`, salida: r`^Fin$` },
        ],
      },
    },
    {
      id: 'm05-t3',
      titulo: 'Escribir con cat >',
      texto:
        'Con `cat >` puedes escribir un fichero desde el teclado, sin editor. Escribe `cat > nota.txt` y pulsa Enter. Luego escribe un par de líneas, con Enter al final de cada una, y termina con **Ctrl+D** en una línea vacía.',
      explicacion:
        '`cat` sin ningún nombre lee del **teclado**, y `>` guarda lo que lee. **Ctrl+D** significa «no hay más»: la entrada se ha acabado. No es lo mismo que Ctrl+C, que corta la orden.',
      comandoSugerido: 'cat > nota.txt',
      solucion: { comandos: ['cat > nota.txt'], respuestas: ['La señal llega', 'cada mañana'] },
      validador: { t: 'fs', asserts: [{ contenido: '/home/neo/Registros/nota.txt', regex: r`\S` }] },
    },
    {
      id: 'm05-t4',
      titulo: 'sort',
      texto: '`sort` ordena líneas alfabéticamente. Escribe `sort tripulacion.txt`.',
      explicacion: 'Sale ordenado en pantalla, pero el fichero **no ha cambiado**. Para guardar el resultado, mándalo a otro: `sort tripulacion.txt > ordenada.txt`. Nunca al mismo: `>` lo vaciaría antes de que `sort` pudiera leerlo.',
      comandoSugerido: 'sort tripulacion.txt',
      validador: { t: 'out', regex: r`^Apoc\nCypher\nMorfeo`, ambito: 'ultimo' },
    },
    {
      id: 'm05-t5',
      titulo: '<',
      texto: '`<` es la flecha contraria: la orden **lee** de un fichero en vez del teclado. Escribe `sort < tripulacion.txt`.',
      explicacion: 'El resultado es el mismo que antes. La diferencia es quién abre el fichero: antes lo hacía `sort`; ahora lo abre bash y se lo da por la entrada. Es útil con las órdenes que solo saben leer del teclado.',
      comandoSugerido: 'sort < tripulacion.txt',
      validador: { t: 'ran', patron: r`^sort\s*<\s*(\./)?tripulacion\.txt$` },
    },
    {
      id: 'm05-t6',
      titulo: 'grep',
      texto: '`grep` busca un texto y enseña **solo las líneas** que lo contienen. Primero va lo que buscas y después el fichero. Escribe `grep Trinity registro.txt`.',
      explicacion: 'De todo el registro han salido solo las líneas de Trinity. Si lo que buscas lleva espacios, ponlo entre comillas. Y si no sale nada, no es un error: es que no hay ninguna.',
      comandoSugerido: 'grep Trinity registro.txt',
      validador: { t: 'ran', patron: r`^grep\s+["']?Trinity["']?\s+(\./)?registro\.txt$` },
    },
    {
      id: 'm05-t7',
      titulo: 'grep -i',
      texto: '`grep` también distingue mayúsculas. Escribe `grep error avisos.txt` y después `grep -i error avisos.txt`.',
      explicacion: 'La primera vez ha salido una línea; con `-i` (*ignore case*), las tres: `Error`, `error` y `ERROR`. Cuando no sepas cómo está escrito algo, usa `-i`.',
      comandoSugerido: 'grep error avisos.txt',
      solucion: { comandos: ['grep error avisos.txt', 'grep -i error avisos.txt'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Búsqueda exacta', t: 'ran', patron: r`^grep\s+["']?error["']?\s+avisos\.txt$`, salida: r`^error de lectura$` },
          { nombre: 'Sin distinguir mayúsculas', t: 'ran', patron: r`^grep\s.*-i`, salida: r`^ERROR: sin respuesta$` },
        ],
      },
    },
    {
      id: 'm05-t8',
      titulo: 'La tubería: |',
      texto:
        '`|` conecta la salida de una orden con la entrada de la siguiente. Se escribe con `AltGr+1`. Busca las líneas de Mouse y quédate con las que llevan un error: `grep Mouse registro.txt | grep error`.',
      explicacion: 'El primer `grep` no ha escrito en pantalla: le ha pasado sus líneas al segundo, que ha dejado solo las que dicen `error`. Puedes encadenar las que quieras. Cada orden hace una cosa pequeña y, juntas, lo que necesites.',
      comandoSugerido: 'grep Mouse registro.txt | grep error',
      validador: { t: 'ran', patron: r`^(grep|cat)\s.*\|\s*grep\s`, salida: r`Mouse error de clave` },
    },
    {
      id: 'm05-t9',
      titulo: 'who',
      texto: '`who` dice quién tiene la sesión abierta en el equipo **ahora**. Ordénalo por nombre: `who | sort`.',
      explicacion: 'Cada línea lleva el usuario, su terminal y desde cuándo está conectado. No lo confundas con `whoami`, que solo habla de ti. Y mira la hora de Cypher.',
      comandoSugerido: 'who | sort',
      validador: { t: 'ran', patron: r`^who\s*\|\s*sort$` },
    },
    {
      id: 'm05-t10',
      titulo: 'find',
      texto:
        '`grep` busca **dentro** de los ficheros; `find` busca los **ficheros** por su nombre, en un directorio y en todos los que cuelgan de él. Escribe `find ../Archivo -name "*.txt"`.',
      explicacion:
        'Primero va **dónde** buscar y después `-name` con **qué** nombre. Con `-iname` no distingue mayúsculas y habría salido también `Senal.TXT`.\n\nLas **comillas** del comodín importan: sin ellas, bash cambia `*.txt` por los ficheros de donde estás antes de que `find` lo vea. Listo para los retos.',
      comandoSugerido: 'find ../Archivo -name "*.txt"',
      validador: { t: 'ran', patron: r`^find\s+\S+\s+-i?name\s+(["'].*["']|\S*\\\*\S*)$`, salida: r`senal\.txt` },
    },
  ],
  retos: [
    {
      id: 'm05-r1',
      titulo: 'Lista oficial',
      enunciado: 'Guarda la tripulación **ordenada alfabéticamente** en un fichero nuevo, `ordenada.txt`, sin cambiar el original.',
      validador: {
        t: 'fs',
        asserts: [
          { contenido: '/home/neo/Registros/ordenada.txt', lineas: ['Apoc', 'Cypher', 'Morfeo', 'Mouse', 'Neo', 'Switch', 'Tanque', 'Trinity'] },
          { contenido: '/home/neo/Registros/tripulacion.txt', regex: '^Trinity\nNeo\n' },
        ],
      },
      pista1: 'Ordena el fichero y manda la salida a otro con una flecha.',
      pista2: 'Escribe `sort tripulacion.txt > ordenada.txt`.',
      solucion: { comandos: ['sort tripulacion.txt > ordenada.txt'] },
    },
    {
      id: 'm05-r2',
      titulo: 'Uno más a bordo',
      enunciado: 'Añade `Sati` al **final** de `tripulacion.txt`, sin perder a nadie por el camino.',
      validador: { t: 'fs', asserts: [{ contenido: '/home/neo/Registros/tripulacion.txt', lineas: ['Trinity', 'Neo', 'Mouse', 'Apoc', 'Morfeo', 'Switch', 'Tanque', 'Cypher', 'Sati'] }] },
      pista1: 'Una flecha borra lo que había; dos, añaden.',
      pista2: 'Escribe `echo Sati >> tripulacion.txt`. Si has perdido la lista, reinicia el reto.',
      solucion: { comandos: ['echo Sati >> tripulacion.txt'] },
    },
    {
      id: 'm05-r3',
      titulo: 'El fichero perdido',
      explorar: true,
      cwd: '/home/neo',
      enunciado: 'En algún sitio de `Archivo` hay **dos** ficheros que se llaman `senal.txt`, pero uno está escrito con mayúsculas. Haz que salgan los dos con **una sola orden**.',
      validador: { t: 'ran', patron: r`^find\s`, salida: r`(senal\.txt[\s\S]*Senal\.TXT|Senal\.TXT[\s\S]*senal\.txt)` },
      pista1: 'La orden que busca por nombre tiene una opción que no distingue mayúsculas. Se parece a la `-i` de `grep`.',
      pista2: 'Escribe `find Archivo -iname senal.txt`.',
      solucion: { comandos: ['find Archivo -iname senal.txt'] },
    },
    {
      id: 'm05-r4',
      titulo: 'Ruido y señal',
      enunciado: 'Guarda en `errores.txt` todas las líneas de `avisos.txt` que hablen de un **error**, esté escrito como esté.',
      validador: { t: 'fs', asserts: [{ contenido: '/home/neo/Registros/errores.txt', lineas: ['Error en el puesto 3', 'error de lectura', 'ERROR: sin respuesta'] }] },
      pista1: 'Busca sin distinguir mayúsculas y manda la salida a un fichero.',
      pista2: 'Escribe `grep -i error avisos.txt > errores.txt`.',
      solucion: { comandos: ['grep -i error avisos.txt > errores.txt'] },
    },
    {
      id: 'm05-r5',
      titulo: 'Mensaje para Tanque',
      enunciado: 'Escribe **desde el teclado**, sin usar `echo`, un fichero `mensaje.txt` con estas dos líneas:\n\n```\nTengo la hora\nBusco el puesto\n```',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Mensaje de dos líneas', t: 'fs', asserts: [{ contenido: '/home/neo/Registros/mensaje.txt', lineas: ['Tengo la hora', 'Busco el puesto'] }] },
          { nombre: 'Sin usar echo', t: 'nunca', patron: r`\becho\b` },
        ],
      },
      pista1: '`cat` sin ningún fichero lee del teclado. Se termina con Ctrl+D en una línea vacía.',
      pista2: 'Escribe `cat > mensaje.txt`, Enter, las dos líneas con su Enter y, al final, Ctrl+D.',
      solucion: { comandos: ['cat > mensaje.txt'], respuestas: ['Tengo la hora', 'Busco el puesto'] },
    },
    {
      id: 'm05-r6',
      titulo: 'Jefe: dos millones de líneas',
      jefe: true,
      explorar: true,
      enunciado:
        'El intruso deja una **SENAL** cada día en `registro.txt`. Encuéntrala.\n1. Muestra solo las líneas con `SENAL`. Fíjate en la hora y en el **puesto**, que se repiten.\n2. Averigua quién trabaja en ese puesto: con **una tubería**, saca las líneas de ese puesto que digan `entrada`.\n3. Guarda en `informe.txt` las líneas de la **señal** y añade **al final** una línea con el **nombre** del sospechoso.\n4. Comprueba en la lista de conectados si está dentro **ahora**: que salga solo su línea.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Señales a la vista', t: 'out', regex: r`^(\d\d/12 09:09 puesto4 SENAL desconocida\n){4}`, ambito: 'cualquiera' },
          { nombre: 'Entradas de ese puesto', t: 'ran', patron: r`\|`, salida: r`^(\d\d/12 \d\d:\d\d puesto4 Cypher entrada\n){4}(?![\s\S])` },
          { nombre: 'Informe completo', t: 'fs', asserts: [{ contenido: '/home/neo/Registros/informe.txt', regex: r`^(\d\d/12 09:09 puesto4 SENAL desconocida\n){4}Cypher\s*$` }] },
          { nombre: 'Sospechoso conectado', t: 'ran', patron: r`^who\s*\|`, salida: r`^cypher\s.*09:09\s*(?![\s\S])` },
        ],
      },
      pista1:
        'Todo sale con `grep`. Para el punto 2, un `grep` busca el puesto y otro, tras la tubería, la palabra `entrada`. En el punto 3 hacen falta las dos flechas: una para crear el informe y otra para añadir. En la lista de conectados los nombres van en minúsculas.',
      pista2:
        'Escribe `grep SENAL registro.txt`, `grep puesto4 registro.txt | grep entrada`, `grep SENAL registro.txt > informe.txt`, `echo Cypher >> informe.txt` y `who | grep cypher`.',
      solucion: {
        comandos: ['grep SENAL registro.txt', 'grep puesto4 registro.txt | grep entrada', 'grep SENAL registro.txt > informe.txt', 'echo Cypher >> informe.txt', 'who | grep cypher'],
      },
    },
  ],
};
