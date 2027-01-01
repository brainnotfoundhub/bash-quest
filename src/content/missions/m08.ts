import { carpeta, conGente, texto } from './sistema';
import { type MissionDef, r } from './types';

const P = '/home/neo/Pasillos';
const GENTE = { trinity: { uid: 1002, grupos: ['nave'] }, smith: { uid: 1003 } };

// Misión 8 · Permisos
export const m08: MissionDef = {
  id: 'm08',
  numero: 8,
  titulo: 'Permisos',
  introduccion: 'Smith ha cambiado las cerraduras del Nodo Cero. Cada fichero dice quién puede leerlo, cambiarlo o ejecutarlo: aprende a leerlo y a cambiarlo.',
  comandosNuevos: ['ls -l', 'chmod', 'u g o a', 'r w x', '+ y -'],
  cwdInicial: P,
  baseFs: conGente(
    {
      Pasillos: {
        'sellado.txt': { contenido: texto('El pasillo 3 da al muelle.'), modo: 0o200 },
        'secreto.txt': { contenido: texto('La clave del ascensor es 0909.'), modo: 0o666 },
        'cartel.txt': { contenido: texto('Prohibido prohibir.'), modo: 0o600 },
        'norma.txt': texto('Norma 1: no se corre por los pasillos.'),
        'saluda.sh': texto('#!/bin/bash', 'echo Puerta abierta'),
        'impreso.txt': { contenido: texto('Solicitud de permiso para pedir permiso.'), modo: 0o600, dueno: 'smith' },
        Sala: carpeta({ modo: 0o600 }, { 'plano.txt': texto('Salida de emergencia: detrás de la máquina de café.') }),
      },
    },
    GENTE,
    { nave: 1004 },
    { home: { murci: carpeta({ modo: 0o750, dueno: 'murci' }, { 'cerrado.txt': { contenido: texto('Aquí no hay nada.'), modo: 0, dueno: 'murci' }, 'horario.txt': { contenido: texto('9:09'), dueno: 'murci', modo: 0o640 } }) } },
  ),
  tutorial: [
    {
      id: 'm08-t0',
      titulo: 'Tres letras, tres grupos',
      informativo: true,
      texto:
        'Cada fichero tiene un **dueño** y un **grupo**, y tres permisos:\n- **r** (*read*): leerlo.\n- **w** (*write*): cambiarlo.\n- **x** (*execute*): ejecutarlo. En un directorio, **entrar** en él.\n\nEsos tres permisos se dan por separado a tres clases de gente: el **dueño** (`u`), su **grupo** (`g`) y los **demás** (`o`, de *others*).',
    },
    {
      id: 'm08-t1',
      titulo: 'Leer ls -l',
      texto: 'Escribe `ls -l` y mira la primera columna: son diez caracteres.',
      explicacion:
        'Coge `-rw-rw-r--` y pártelo: `-` `rw-` `rw-` `r--`\n\nEl primero dice **qué es**: `-` un fichero, `d` un directorio. Después van tres grupos de tres: **dueño**, **grupo** y **demás**. Si hay letra, tiene ese permiso. Si hay un guion, no.\n\nLas dos columnas con nombres son el dueño y el grupo. Mira de quién es `impreso.txt`.',
      comandoSugerido: 'ls -l',
      validador: { t: 'ran', patron: r`^ls\s+-\w*l`, salida: r`^--w------- .*sellado\.txt` },
    },
    {
      id: 'm08-t2',
      titulo: 'Leer no es escribir',
      texto: '`sellado.txt` es tuyo, pero solo tiene la `w`. Intenta leerlo con `cat sellado.txt` y después dale la lectura al dueño: `chmod u+r sellado.txt`. Vuelve a leerlo.',
      explicacion:
        'Poder escribir **no** incluye poder leer: cada letra va por su cuenta.\n\n`chmod` cambia los permisos. Se lee de izquierda a derecha: a **quién** (`u`, tú, el dueño), `+` para **dar** y **qué** (`r`). Todo pegado, sin espacios.',
      comandoSugerido: 'chmod u+r sellado.txt',
      solucion: { comandos: ['cat sellado.txt', 'chmod u+r sellado.txt', 'cat sellado.txt'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Intentado sin permiso', t: 'ran', patron: r`^(cat|more)\s.*sellado\.txt$`, salida: 'Permiso denegado' },
          { nombre: 'Permiso de lectura dado', t: 'fs', asserts: [{ permisos: `${P}/sellado.txt`, modo: '600' }] },
          { nombre: 'Leído', t: 'out', contiene: 'da al muelle', ambito: 'cualquiera' },
        ],
      },
    },
    {
      id: 'm08-t3',
      titulo: 'Quitar con -',
      texto: '`secreto.txt` lo puede leer y cambiar **cualquiera**. Quítaselo todo al grupo y a los demás: `chmod go-rw secreto.txt`. Compruébalo con `ls -l secreto.txt`.',
      explicacion: 'Puedes juntar destinatarios (`go`) y permisos (`rw`). Con `-` se quitan. Ha quedado `-rw-------`: solo tú. Es lo que conviene para una contraseña o una clave.',
      comandoSugerido: 'chmod go-rw secreto.txt',
      solucion: { comandos: ['chmod go-rw secreto.txt', 'ls -l secreto.txt'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Secreto a salvo', t: 'fs', asserts: [{ permisos: `${P}/secreto.txt`, modo: '600' }] },
          { nombre: 'Comprobado', t: 'ran', patron: r`^ls\s+-\w*l`, salida: r`^-rw------- .*secreto\.txt` },
        ],
      },
    },
    {
      id: 'm08-t4',
      titulo: 'Para todos: a',
      texto: 'Un cartel que nadie puede leer no sirve de mucho. Con `a` (*all*) se lo das a los tres a la vez: `chmod a+r cartel.txt`.',
      explicacion: '`a+r` es lo mismo que `ugo+r`. Ahora tiene `-rw-r--r--`: todos lo leen y solo tú lo cambias. Es lo más habitual en un fichero normal.',
      comandoSugerido: 'chmod a+r cartel.txt',
      validador: { t: 'fs', asserts: [{ permisos: `${P}/cartel.txt`, modo: '644' }] },
    },
    {
      id: 'm08-t5',
      titulo: 'Protegerse de uno mismo',
      texto: 'Quita la escritura a todos en `norma.txt` con `chmod a-w norma.txt` e intenta cambiarlo: `echo Norma 2 >> norma.txt`.',
      explicacion:
        'Ni siquiera tú, que eres el dueño, puedes escribir. Es una forma de protegerte de tus propios despistes. Pero sigues siendo el dueño: con un `u+w` lo recuperas cuando quieras.',
      comandoSugerido: 'chmod a-w norma.txt',
      solucion: { comandos: ['chmod a-w norma.txt', 'echo Norma 2 >> norma.txt'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Nadie puede escribir', t: 'fs', asserts: [{ permisos: `${P}/norma.txt`, modo: '444' }] },
          { nombre: 'Intento rechazado', t: 'ran', patron: r`>\s*(\./)?norma\.txt$`, salida: 'Permiso denegado' },
        ],
      },
    },
    {
      id: 'm08-t6',
      titulo: 'La x en un directorio',
      texto: 'En un directorio, la `x` es el permiso para **entrar**. Prueba con `cd Sala`. Después, `chmod u+x Sala` y `cd Sala` otra vez.',
      explicacion:
        'Con la `r` sola se ven los nombres de lo que hay dentro, pero no se puede entrar ni abrir nada. Los directorios casi siempre llevan `r` y `x` juntas.\n\nLa `x` de los **ficheros** la usarás mucho cuando escribas tus propios programas.',
      comandoSugerido: 'chmod u+x Sala',
      solucion: { comandos: ['cd Sala', 'chmod u+x Sala', 'cd Sala'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Puerta cerrada', t: 'ran', patron: r`^cd\s+Sala/?$`, salida: 'Permiso denegado' },
          { nombre: 'Permiso para entrar', t: 'fs', asserts: [{ permisos: `${P}/Sala`, modo: '700' }] },
          { nombre: 'Dentro', t: 'cwd', ruta: `${P}/Sala` },
        ],
      },
    },
    {
      id: 'm08-t7',
      titulo: 'Lo que no es tuyo',
      texto: 'Vuelve con `cd ..`. `impreso.txt` es de Smith. Intenta `chmod o+r impreso.txt` y, cuando falle, repítelo con `sudo`. Después, léelo con `cat impreso.txt`.',
      explicacion: 'Los permisos de un fichero solo los cambia **su dueño**… o root. Para root, los permisos no son un obstáculo. Por eso conviene no ser root todo el rato. Listo para los retos.',
      comandoSugerido: 'sudo chmod o+r impreso.txt',
      solucion: { comandos: ['cd ..', 'chmod o+r impreso.txt', 'sudo chmod o+r impreso.txt', 'cat impreso.txt'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Rechazado por no ser el dueño', t: 'ran', patron: r`^chmod\s.*impreso\.txt$`, salida: 'Operación no permitida' },
          { nombre: 'Permiso dado como root', t: 'fs', asserts: [{ permisos: `${P}/impreso.txt`, modo: '604', dueno: 'smith' }] },
          { nombre: 'Impreso leído', t: 'out', contiene: 'pedir permiso', ambito: 'cualquiera' },
        ],
      },
    },
  ],
  retos: [
    {
      id: 'm08-r1',
      titulo: 'Diez caracteres',
      enunciado: 'En `lista.txt` guarda la lista **larga** de este directorio, pero solo las líneas de los **directorios**. Pista: los directorios se reconocen por el primer carácter.',
      validador: { t: 'fs', asserts: [{ contenido: `${P}/lista.txt`, regex: r`^d[rwx-]{9}[^\n]*Sala\n$` }] },
      pista1: 'Une la lista larga con `grep` mediante una tubería. Busca algo que solo salga en la línea de un directorio, como el comienzo de sus permisos.',
      pista2: 'Escribe `ls -l | grep drw > lista.txt`.',
      solucion: { comandos: ['ls -l | grep drw > lista.txt'] },
    },
    {
      id: 'm08-r2',
      titulo: 'Secreto a voces',
      enunciado: '`secreto.txt` lo puede leer y cambiar cualquiera. Déjalo en `-rw-r-----`: tú lo lees y lo cambias, tu grupo **solo lo lee** y los demás, nada.',
      validador: { t: 'fs', asserts: [{ permisos: `${P}/secreto.txt`, modo: '640' }] },
      pista1: 'Compara lo que tiene con lo que quieres, trío a trío. Sobra un permiso al grupo y dos a los demás. Puedes hacerlo en dos órdenes.',
      pista2: 'Escribe `chmod g-w secreto.txt` y `chmod o-rw secreto.txt`.',
      solucion: { comandos: ['chmod g-w secreto.txt', 'chmod o-rw secreto.txt'] },
    },
    {
      id: 'm08-r3',
      titulo: 'Puerta giratoria',
      enunciado: 'Da permiso de ejecución a **todos** en `saluda.sh`, sin cambiar los demás permisos, y comprueba en la lista larga que se ven las tres `x`.',
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Ejecución para todos', t: 'fs', asserts: [{ permisos: `${P}/saluda.sh`, modo: '775' }] },
          { nombre: 'Las tres x a la vista', t: 'ran', patron: r`^(ls\s+-\w*l|dir\s+-l)`, salida: r`^-rwxrwxr-x .*saluda\.sh` },
        ],
      },
      pista1: 'Hay una letra que significa «todos a la vez». El permiso es el de ejecutar.',
      pista2: 'Escribe `chmod a+x saluda.sh` y `ls -l saluda.sh`.',
      solucion: { comandos: ['chmod a+x saluda.sh', 'ls -l saluda.sh'] },
    },
    {
      id: 'm08-r4',
      titulo: 'La sala sellada',
      enunciado: 'Dentro de `Sala` hay un plano y no puedes entrar a por él. Consigue el permiso que falta y **copia** `plano.txt` aquí, en `Pasillos`.',
      validador: { t: 'fs', asserts: [{ contenido: `${P}/plano.txt`, contiene: 'máquina de café' }] },
      pista1: 'En un directorio, el permiso de entrar es la `x`. Con él puedes copiar lo que hay dentro sin moverte de aquí.',
      pista2: 'Escribe `chmod u+x Sala` y `cp Sala/plano.txt .`.',
      solucion: { comandos: ['chmod u+x Sala', 'cp Sala/plano.txt .'] },
    },
    {
      id: 'm08-r5',
      titulo: 'El impreso de Smith',
      enunciado: 'Smith te pide rellenar `impreso.txt`, pero es suyo y no puedes ni leerlo. Haz que **los demás** puedan leerlo y escribirlo, y añade al final una línea que diga `Denegado`.',
      validador: {
        t: 'fs',
        asserts: [
          { permisos: `${P}/impreso.txt`, modo: '606', dueno: 'smith' },
          { contenido: `${P}/impreso.txt`, regex: r`^Solicitud[^\n]*\nDenegado\n$` },
        ],
      },
      pista1: 'No eres el dueño, así que necesitas a root para cambiar los permisos. Tú, para ese fichero, eres de los «demás».',
      pista2: 'Escribe `sudo chmod o+rw impreso.txt` y `echo Denegado >> impreso.txt`.',
      solucion: { comandos: ['sudo chmod o+rw impreso.txt', 'echo Denegado >> impreso.txt'] },
    },
    {
      id: 'm08-r6',
      titulo: 'Jefe: recuperar los pasillos',
      jefe: true,
      explorar: true,
      enunciado:
        'Smith ha pasado por aquí con `chmod`. Déjalo todo como debe estar:\n1. `cartel.txt`: todos lo leen, solo el dueño lo cambia.\n2. `norma.txt`: **nadie** puede cambiarla, ni tú. Todos la leen.\n3. `saluda.sh`: solo **el dueño** puede ejecutarlo.\n4. `Sala`: el dueño y su grupo pueden ver lo que hay **y entrar**. Los demás, nada.\n5. En la carpeta de `murci` hay un fichero con **diez guiones seguidos**. Encuéntralo y escribe su nombre en `sospechoso.txt`.',
      setup: { home: { neo: { Pasillos: { 'norma.txt': { contenido: texto('Norma 1: no se corre por los pasillos.'), modo: 0o662 }, 'saluda.sh': { contenido: texto('#!/bin/bash', 'echo Puerta abierta'), modo: 0o675 } } } } },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Cartel legible', t: 'fs', asserts: [{ permisos: `${P}/cartel.txt`, modo: '644' }] },
          { nombre: 'Norma intocable', t: 'fs', asserts: [{ permisos: `${P}/norma.txt`, modo: '444' }] },
          { nombre: 'Script solo para el dueño', t: 'fs', asserts: [{ permisos: `${P}/saluda.sh`, modo: '764' }] },
          { nombre: 'Sala abierta al grupo', t: 'fs', asserts: [{ permisos: `${P}/Sala`, modo: '750' }] },
          { nombre: 'Fichero cerrado localizado', t: 'fs', asserts: [{ contenido: `${P}/sospechoso.txt`, regex: r`cerrado\.txt` }] },
        ],
      },
      pista1:
        'Antes de cada uno, mira con `ls -l` qué tiene y qué le falta. En `saluda.sh` sobran dos `x` y falta una. En `Sala`, el dueño necesita la `x`, y el grupo, `r` y `x`. La carpeta de murci solo la ve root.',
      pista2:
        'Escribe `chmod a+r cartel.txt`, `chmod a-w norma.txt`, `chmod a+r norma.txt`, `chmod u+x saluda.sh`, `chmod go-x saluda.sh`, `chmod u+x Sala`, `chmod g+rx Sala`, `sudo ls -l /home/murci` y `echo cerrado.txt > sospechoso.txt`.',
      solucion: {
        comandos: [
          'chmod a+r cartel.txt',
          'chmod a-w norma.txt',
          'chmod a+r norma.txt',
          'chmod u+x saluda.sh',
          'chmod go-x saluda.sh',
          'chmod u+x Sala',
          'chmod g+rx Sala',
          'sudo ls -l /home/murci',
          'echo cerrado.txt > sospechoso.txt',
        ],
      },
    },
  ],
};
