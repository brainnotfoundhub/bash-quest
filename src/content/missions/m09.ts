import { carpeta, conGente, texto } from './sistema';
import { type MissionDef, r } from './types';

const C = '/home/neo/Cerrajeria';
const GENTE = { trinity: { uid: 1002, grupos: ['nave'] }, cerrajero: { uid: 1003, grupos: ['nave'] } };

/** La lista que guarda murci. Sale también en el extra. */
const LISTA = texto('Cosas que echo de menos:', '1. pause', '2. cls', '3. La barra que se inclina hacia el otro lado', '4. Que alguien pulse una tecla');

// Misión 9 · La clave de tres cifras
export const m09: MissionDef = {
  id: 'm09',
  numero: 9,
  titulo: 'La clave de tres cifras',
  introduccion: 'El Cerrajero tiene la llave de todas las puertas, y todas son de tres cifras. Aprende a escribir los permisos con números y a cambiar de dueño lo que haga falta.',
  comandosNuevos: ['chmod 764', '4 2 1', 'chown', 'chgrp'],
  cwdInicial: C,
  baseFs: conGente(
    {
      Cerrajeria: {
        'puerta1.txt': texto('Al taller.'),
        'puerta2.txt': texto('A la azotea.'),
        'puerta3.sh': texto('#!/bin/bash', 'echo Clic'),
        'llave.txt': texto('Llave maestra. No perder.'),
        'plano.txt': texto('512 puertas. Una buena.'),
        Caja: carpeta({ modo: 0o777 }, { 'ganzua.txt': texto('Por si acaso.') }),
      },
    },
    GENTE,
    { nave: 1004 },
    { home: { murci: carpeta({ modo: 0o750, dueno: 'murci' }, { 'cerrado.txt': { contenido: LISTA, modo: 0, dueno: 'murci' } }) } },
  ),
  tutorial: [
    {
      id: 'm09-t0',
      titulo: '4, 2 y 1',
      informativo: true,
      texto:
        'Cada permiso vale un número: **r = 4**, **w = 2**, **x = 1**. Se **suman**, y sale una cifra para cada trío:\n- `rwx` es 4 + 2 + 1 = **7**\n- `rw-` es 4 + 2 = **6**\n- `r-x` es 4 + 1 = **5**\n- `r--` es **4** y `---` es **0**\n\nCon tres cifras lo dices todo: **dueño, grupo y demás**, en ese orden. `rwxrw-r--` es **764**.',
    },
    {
      id: 'm09-t1',
      titulo: 'chmod 764',
      texto: 'Mira cómo está con `ls -l puerta3.sh` y ponle la clave completa: `chmod 764 puerta3.sh`. Vuelve a mirar.',
      explicacion:
        'Ha quedado `-rwxrw-r--`: 7 para ti, 6 para tu grupo, 4 para los demás. Con letras **añades o quitas**; con números **dices cómo queda entero**, dé igual lo que hubiera antes.',
      comandoSugerido: 'chmod 764 puerta3.sh',
      solucion: { comandos: ['ls -l puerta3.sh', 'chmod 764 puerta3.sh', 'ls -l puerta3.sh'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Permisos 764', t: 'fs', asserts: [{ permisos: `${C}/puerta3.sh`, modo: '764' }] },
          { nombre: 'Comprobado', t: 'ran', patron: r`^ls\s+-\w*l`, salida: r`^-rwxrw-r-- .*puerta3\.sh` },
        ],
      },
    },
    {
      id: 'm09-t2',
      titulo: 'Solo para ti',
      texto: 'Haz la cuenta: tú lees y escribes, y nadie más puede nada. Es `chmod 600 llave.txt`.',
      explicacion: '4 + 2 para ti, 0 y 0 para el resto: `-rw-------`. Es la clave de las cosas privadas.',
      comandoSugerido: 'chmod 600 llave.txt',
      validador: { t: 'fs', asserts: [{ permisos: `${C}/llave.txt`, modo: '600' }] },
    },
    {
      id: 'm09-t3',
      titulo: 'Directorios',
      texto: 'Los números sirven igual con directorios. `Caja` está abierta de par en par, en **777**. Ciérrala un poco: `chmod 755 Caja`. Compruébalo con `ls -l`.',
      explicacion:
        '`drwxr-xr-x`: tú haces lo que quieras; los demás entran y miran, pero no crean ni borran. Es lo normal en un directorio.\n\n**777** significa «cualquiera puede hacer cualquier cosa». Si alguien te lo propone como solución, es que no ha buscado el problema.',
      comandoSugerido: 'chmod 755 Caja',
      solucion: { comandos: ['chmod 755 Caja', 'ls -l'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Caja en 755', t: 'fs', asserts: [{ permisos: `${C}/Caja`, modo: '755' }] },
          { nombre: 'Comprobado', t: 'ran', patron: r`^ls\s+-\w*l`, salida: r`^drwxr-xr-x .*Caja` },
        ],
      },
    },
    {
      id: 'm09-t4',
      titulo: 'chown',
      texto: '`chown` (*change owner*) cambia el **dueño**. Primero el usuario y después el fichero. Entrega la llave al Cerrajero: `sudo chown cerrajero llave.txt`. Mira el resultado con `ls -l`.',
      explicacion:
        'Ha cambiado la primera de las dos columnas con nombres. Hace falta `sudo` **siempre**, aunque el fichero sea tuyo: nadie puede cargarle sus ficheros a otro.\n\nY como tenía 600 y ya no es tuya, **tú ya no puedes leerla**.',
      comandoSugerido: 'sudo chown cerrajero llave.txt',
      solucion: { comandos: ['sudo chown cerrajero llave.txt', 'ls -l'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Llave entregada', t: 'fs', asserts: [{ permisos: `${C}/llave.txt`, dueno: 'cerrajero' }] },
          { nombre: 'Comprobado', t: 'ran', patron: r`^ls\s+-\w*l`, salida: r`cerrajero .*llave\.txt` },
        ],
      },
    },
    {
      id: 'm09-t5',
      titulo: 'chgrp',
      texto: '`chgrp` (*change group*) cambia el **grupo**. Haz que el plano sea de toda la nave: `sudo chgrp nave plano.txt`. Mira otra vez con `ls -l`.',
      explicacion:
        'El dueño sigues siendo tú y el grupo es `nave`: el segundo número de sus permisos se aplica ahora a toda la tripulación. Un fichero compartido suele ser esto: **grupo común y un 6 en medio**. Listo para los retos.',
      comandoSugerido: 'sudo chgrp nave plano.txt',
      solucion: { comandos: ['sudo chgrp nave plano.txt', 'ls -l'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Plano de la nave', t: 'fs', asserts: [{ permisos: `${C}/plano.txt`, dueno: 'neo', grupo: 'nave' }] },
          { nombre: 'Comprobado', t: 'ran', patron: r`^ls\s+-\w*l`, salida: r`nave .*plano\.txt` },
        ],
      },
    },
  ],
  retos: [
    {
      id: 'm09-r1',
      titulo: 'Solo mirar',
      enunciado: 'Pon `puerta1.txt` de modo que tú y tu grupo podáis **solo leerla**, y los demás, nada. Con **números**.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Permisos correctos', t: 'fs', asserts: [{ permisos: `${C}/puerta1.txt`, modo: '440' }] },
          { nombre: 'Con números', t: 'ran', patron: r`^(sudo\s+)?chmod\s+0?[0-7]{3}\s` },
        ],
      },
      pista1: 'Leer vale 4. Haz tres cuentas: tú, tu grupo y los demás.',
      pista2: 'Escribe `chmod 440 puerta1.txt`.',
      solucion: { comandos: ['chmod 440 puerta1.txt'] },
    },
    {
      id: 'm09-r2',
      titulo: 'De letras a números',
      enunciado: 'El Cerrajero quiere que `puerta2.txt` quede en `-rw-rw----` y `puerta3.sh`, en `-rwxr-xr--`. Con números y en **dos órdenes**.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'puerta2.txt', t: 'fs', asserts: [{ permisos: `${C}/puerta2.txt`, modo: '660' }] },
          { nombre: 'puerta3.sh', t: 'fs', asserts: [{ permisos: `${C}/puerta3.sh`, modo: '754' }] },
          { nombre: 'Sin usar letras', t: 'nunca', patron: r`chmod\s+[ugoa+-]` },
        ],
      },
      pista1: 'Parte cada uno en tríos, sin contar el primer guion. `rw-` es 6; `r-x` es 5.',
      pista2: 'Escribe `chmod 660 puerta2.txt` y `chmod 754 puerta3.sh`.',
      solucion: { comandos: ['chmod 660 puerta2.txt', 'chmod 754 puerta3.sh'] },
    },
    {
      id: 'm09-r3',
      titulo: 'De números a letras',
      enunciado: 'En `clave.txt`, escribe cómo se ven en `ls -l` los permisos **751** de un fichero: diez caracteres, empezando por el guion. Puedes comprobarlo con cualquier fichero antes de contestar.',
      validador: { t: 'fs', asserts: [{ contenido: `${C}/clave.txt`, regex: r`^\s*-rwxr-x--x\s*$` }] },
      pista1: '7 es 4+2+1, 5 es 4+1 y 1 es solo la x. Si dudas, ponle 751 a `puerta1.txt` y mírala.',
      pista2: 'Escribe `echo -rwxr-x--x > clave.txt`.',
      solucion: { comandos: ['chmod 751 puerta1.txt', 'ls -l puerta1.txt', 'echo -rwxr-x--x > clave.txt'] },
    },
    {
      id: 'm09-r4',
      titulo: 'Cambio de manos',
      enunciado: 'Trinity se queda con `llave.txt`: que sea su **dueña** y que el grupo sea `nave`. Los permisos no los toques.',
      validador: { t: 'fs', asserts: [{ permisos: `${C}/llave.txt`, dueno: 'trinity', grupo: 'nave', modo: '664' }] },
      pista1: 'Son dos órdenes distintas: una para el dueño y otra para el grupo. Las dos necesitan permiso de administrador.',
      pista2: 'Escribe `sudo chown trinity llave.txt` y `sudo chgrp nave llave.txt`.',
      solucion: { comandos: ['sudo chown trinity llave.txt', 'sudo chgrp nave llave.txt'] },
    },
    {
      id: 'm09-r5',
      titulo: 'Taller compartido',
      enunciado: 'Prepara un directorio nuevo, `Taller`, para trabajar en equipo: del grupo `nave`, donde tú y el grupo podáis hacer **de todo** y los demás **no puedan ni entrar**.',
      validador: { t: 'fs', asserts: [{ esCarpeta: `${C}/Taller` }, { permisos: `${C}/Taller`, dueno: 'neo', grupo: 'nave', modo: '770' }] },
      pista1: 'Créalo, cámbiale el grupo y ponle la clave: todo, todo y nada.',
      pista2: 'Escribe `mkdir Taller`, `sudo chgrp nave Taller` y `chmod 770 Taller`.',
      solucion: { comandos: ['mkdir Taller', 'sudo chgrp nave Taller', 'chmod 770 Taller'] },
    },
    {
      id: 'm09-r6',
      titulo: 'Jefe: la puerta cerrada por dentro',
      jefe: true,
      explorar: true,
      enunciado:
        'El fichero `/home/murci/cerrado.txt` tiene los permisos en **000**. Es hora de abrirlo.\n1. **Cópialo** aquí con el nombre `lista.txt`.\n2. Haz que la copia sea **tuya**: dueño `neo` y grupo `neo`.\n3. Ponle permisos para que tú la leas y la cambies, tu grupo la lea y los demás, nada.\n4. **Léela**.\n5. El original, ni tocarlo: tiene que seguir en 000 y ser de murci.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Copia hecha', t: 'fs', asserts: [{ contenido: `${C}/lista.txt`, contiene: 'pause' }] },
          { nombre: 'Copia de neo', t: 'fs', asserts: [{ permisos: `${C}/lista.txt`, dueno: 'neo', grupo: 'neo' }] },
          { nombre: 'Clave correcta', t: 'fs', asserts: [{ permisos: `${C}/lista.txt`, modo: '640' }] },
          { nombre: 'Lista leída', t: 'ran', patron: r`^(cat|more)\s.*lista\.txt$`, salida: 'Que alguien pulse una tecla' },
          { nombre: 'Original intacto', t: 'fs', asserts: [{ permisos: '/home/murci/cerrado.txt', modo: '0', dueno: 'murci' }, { existe: `${C}/lista.txt` }] },
        ],
      },
      pista1:
        'Para root, 000 no es un problema: cópialo con `sudo`. Pero lo que copia root **es de root**: después tendrás que cambiarle el dueño y el grupo. La clave: 4+2, 4 y 0.',
      pista2:
        'Escribe `sudo cp /home/murci/cerrado.txt lista.txt`, `sudo chown neo lista.txt`, `sudo chgrp neo lista.txt`, `chmod 640 lista.txt` y `cat lista.txt`.',
      solucion: { comandos: ['sudo cp /home/murci/cerrado.txt lista.txt', 'sudo chown neo lista.txt', 'sudo chgrp neo lista.txt', 'chmod 640 lista.txt', 'cat lista.txt'] },
    },
  ],
};
