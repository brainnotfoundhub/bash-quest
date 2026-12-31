// Retos extra: uno por misión, con el id de la misión como clave. Más difíciles, sin tutorial ni pistas.

import { cuentas, texto } from './sistema';
import { type ExtraDef, r } from './types';

export const EXTRAS: Record<string, ExtraDef> = {
  m01: {
    id: 'm01-extra',
    titulo: 'La firma',
    reloj: '05/04/2027 09:09',
    enunciado:
      'Con **una sola línea**, deja en pantalla exactamente esto. La segunda línea es la fecha y la hora del equipo, y no vale escribirlas a mano:\n\n```\nNeo; despierta\n05-04-2027 09:09\n```',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Las dos líneas exactas', t: 'out', regex: r`^Neo; despierta\n05-04-2027 09:09$`, ambito: 'cualquiera' },
        { nombre: 'Con la hora del equipo', t: 'ran', patron: r`^(?!.*2027).*\bdate\b`, salida: r`^Neo; despierta\n05-04-2027 09:09$` },
      ],
    },
    solucion: { comandos: ['echo "Neo; despierta" ; date "+%d-%m-%Y %H:%M"'] },
  },
  m02: {
    id: 'm02-extra',
    titulo: 'A ciegas',
    cwd: '/opt/faro/sur/muelle',
    enunciado:
      'Los agentes vigilan las rutas que empiezan por `/` y por `~`. Desde donde estás, llega a `/home/neo/Nave/Sala de carga` con **una sola** orden `cd` y **una ruta relativa**. Después, enseña lo que hay en `/home/neo/Nave/Puente` sin moverte y también con ruta relativa.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'En la sala de carga de un salto', t: 'ran', patron: r`^cd\s+["']?\.\.`, en: '/home/neo/Nave/Sala de carga' },
        { nombre: 'Puente listado desde allí', t: 'ran', patron: r`^ls\s+["']?\.\./Puente/?["']?$`, en: '/home/neo/Nave/Sala de carga', salida: r`mandos\.txt` },
        { nombre: 'Un solo cd', t: 'nunca', patron: r`(cd\s.*;.*cd\s|^cd\s*$|^cd\s+["']?(/|~|-|\.\./?["']?$|\.\./\.\./?["']?$))` },
      ],
    },
    solucion: { comandos: ['cd "../../../../home/neo/Nave/Sala de carga"', 'ls ../Puente'] },
  },
  m03: {
    id: 'm03-extra',
    titulo: 'El arquitecto impaciente',
    enunciado:
      'Construye esto dentro de `Taller` con **una sola orden** `mkdir`:\n\n```\nZion\n  Muelle\n    Grua 1\n    Grua 2\n  Templo\n```',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Zion según el plano', t: 'fs', asserts: [{ arbolIgual: '/home/neo/Taller', esperado: { Zion: { Muelle: { 'Grua 1': {}, 'Grua 2': {} }, Templo: {} } } }] },
        { nombre: 'Con una sola orden', t: 'ran', patron: r`^mkdir\s(?=[^;&|]*Grua\\? 1)(?=[^;&|]*Grua\\? 2)(?=[^;&|]*Templo)[^;&|]*$` },
      ],
    },
    solucion: { comandos: ['mkdir -p "Zion/Muelle/Grua 1" "Zion/Muelle/Grua 2" Zion/Templo'] },
  },
  m04: {
    id: 'm04-extra',
    titulo: 'Doble fondo',
    explorar: true,
    setup: {
      home: {
        neo: {
          NaveVieja: {
            'nota1.txt': 'x',
            'nota2.txt': 'x',
            'nota12.txt': 'x',
            'Nota3.txt': 'x',
            '.nota4.txt': texto('Aquí no'),
            '.caja': { '.fondo': { 'llave.dat': texto('La cuchara no existe'), 'ruido.dat': '\x89PNG' } },
          },
        },
      },
    },
    enunciado:
      'En la nave vieja hay una caja con doble fondo, y dentro, dos ficheros `.dat`.\n1. Averigua cuál de los dos es un **texto** y cópialo a `Refugio` como `llave.txt`.\n2. Mueve a `Refugio`, con **una sola orden** y un comodín, los ficheros `nota1.txt` y `nota2.txt`, y ninguno más.\n3. Borra la caja entera.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Tipo de los .dat averiguado', t: 'ran', patron: r`^file\s`, salida: r`PNG image` },
        { nombre: 'Refugio con lo justo', t: 'fs', asserts: [{ arbolIgual: '/home/neo/Refugio', esperado: { 'llave.txt': '', 'nota1.txt': '', 'nota2.txt': '' } }, { contenido: '/home/neo/Refugio/llave.txt', contiene: 'cuchara' }] },
        { nombre: 'Notas de una vez y con comodín', t: 'ran', patron: r`^mv\s[^;]*[?*\[]` },
        {
          nombre: 'Caja borrada y lo demás a salvo',
          t: 'fs',
          asserts: [{ noExiste: '/home/neo/NaveVieja/.caja' }, { existe: '/home/neo/NaveVieja/nota12.txt' }, { existe: '/home/neo/NaveVieja/Nota3.txt' }, { existe: '/home/neo/NaveVieja/.nota4.txt' }],
        },
      ],
    },
    solucion: { comandos: ['ls -a', 'ls -a .caja', 'file .caja/.fondo/*', 'cp .caja/.fondo/llave.dat ~/Refugio/llave.txt', 'mv nota?.txt ~/Refugio', 'rm -r .caja'] },
  },
  m05: {
    id: 'm05-extra',
    titulo: 'La línea perfecta',
    enunciado:
      'Con **una sola línea y sin usar `;`**, guarda en `mouse.txt` las conexiones de Mouse del **30/12** y del **29/12** que digan `entrada`, ordenadas. Ninguna otra puede colarse, y no vale crear ficheros intermedios.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'mouse.txt correcto', t: 'fs', asserts: [{ contenido: '/home/neo/Registros/mouse.txt', regex: r`^29/12 \d\d:\d\d puesto3 Mouse entrada\n30/12 \d\d:\d\d puesto3 Mouse entrada\s*$` }] },
        { nombre: 'Con una sola línea', t: 'ran', patron: r`^[^;>]*\|[^;>]*>\s*\S*mouse\.txt$` },
        { nombre: 'Sin ficheros de más', t: 'fs', asserts: [{ arbolIgual: '/home/neo/Registros', esperado: { 'tripulacion.txt': '', 'registro.txt': '', 'avisos.txt': '', 'mouse.txt': '' } }] },
      ],
    },
    solucion: { comandos: ['grep Mouse registro.txt | grep entrada | grep "[23][90]/12" | sort > mouse.txt'] },
  },
  m06: {
    id: 'm06-extra',
    titulo: 'El otro número cero',
    setup: { etc: cuentas({ servicio: { uid: 0, casa: '/tmp', clave: 'blanco' } }) },
    enunciado:
      'El Arquitecto sospecha que hay **otro root**: alguien con un nombre inocente y el UID **0**.\n1. Encuéntralo y guarda en `ceros.txt` **solo** las líneas de `/etc/passwd` de quienes tienen UID 0, ordenadas por nombre.\n2. Averigua si puede entrar: guarda en `clave.txt` su línea de `/etc/shadow`.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Los dos ceros', t: 'fs', asserts: [{ contenido: '/home/neo/ceros.txt', regex: r`^root:x:0:[^\n]*\nservicio:x:0:[^\n]*\n$` }] },
        { nombre: 'Su clave', t: 'fs', asserts: [{ contenido: '/home/neo/clave.txt', regex: r`^servicio:\$[^\n]*\n$` }] },
      ],
    },
    solucion: { comandos: ['grep x:0: /etc/passwd | sort > ceros.txt', 'sudo grep servicio /etc/shadow > clave.txt'], respuestas: ['conejo'] },
  },
  m07: {
    id: 'm07-extra',
    titulo: 'Mudanza de grupo',
    enunciado:
      'La nave se queda sin `puente` y sin `armas`, y todo pasa a un grupo nuevo, `cubierta`.\n1. Crea `cubierta` y mete en él a quienes estaban en `puente` o en `armas`, **sin tocar** sus demás grupos.\n2. Borra los dos grupos viejos.\n3. Crea la cuenta `cypher` con carpeta `/home/cypher`, sin `useradd`, y deja que `cubierta` sea su **único** grupo secundario.\n4. Guarda en `cubierta.txt` la línea del grupo nuevo.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Trinity y Switch en cubierta', t: 'fs', asserts: [{ usuario: 'trinity', grupos: ['cubierta', 'nave'] }, { usuario: 'switch', grupos: ['cubierta', 'nave'] }] },
        { nombre: 'Grupos viejos fuera', t: 'fs', asserts: [{ noHayGrupo: 'puente' }, { noHayGrupo: 'armas' }] },
        { nombre: 'Cypher, solo en cubierta', t: 'fs', asserts: [{ usuario: 'cypher', casa: '/home/cypher', grupos: ['cubierta'], sinGrupos: ['users', 'nave', 'sudo'] }, { esCarpeta: '/home/cypher' }] },
        { nombre: 'Sin useradd', t: 'nunca', patron: r`useradd` },
        { nombre: 'Línea guardada', t: 'fs', asserts: [{ contenido: '/home/neo/cubierta.txt', regex: r`^cubierta:x:\d+:(?=.*trinity)(?=.*switch)(?=.*cypher)[^\n]*\n$` }] },
      ],
    },
    solucion: {
      comandos: [
        'sudo groupadd cubierta',
        'sudo usermod -aG cubierta trinity',
        'sudo usermod -aG cubierta switch',
        'sudo groupdel puente',
        'sudo groupdel armas',
        'sudo adduser cypher',
        'sudo usermod -G cubierta cypher',
        'grep cubierta /etc/group > cubierta.txt',
      ],
      respuestas: ['filete', 'filete', '', '', '', '', '', 's'],
    },
  },
  m08: {
    id: 'm08-extra',
    titulo: 'Buzón de sugerencias',
    enunciado:
      'Smith quiere un buzón: un directorio `Buzon` donde **los demás** puedan entrar y dejar papeles, pero **sin poder ver** la lista de lo que hay. Tú, de todo. Tu grupo, nada.\n\nDespués, deja dentro `queja.txt`, un fichero que solo tú puedas leer y que **nadie** pueda cambiar.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Buzón a ciegas', t: 'fs', asserts: [{ esCarpeta: '/home/neo/Pasillos/Buzon' }, { permisos: '/home/neo/Pasillos/Buzon', modo: '703' }] },
        { nombre: 'Queja protegida', t: 'fs', asserts: [{ permisos: '/home/neo/Pasillos/Buzon/queja.txt', modo: '400' }] },
      ],
    },
    solucion: { comandos: ['mkdir Buzon', 'chmod g-rwx Buzon', 'chmod o-r Buzon', 'chmod o+wx Buzon', 'touch Buzon/queja.txt', 'chmod a-w Buzon/queja.txt', 'chmod go-r Buzon/queja.txt'] },
  },
  m09: {
    id: 'm09-extra',
    titulo: 'La puerta 512',
    setup: { home: { neo: { Cerrajeria: { Puertas: { 'p1.txt': { contenido: texto('Pared.'), modo: 0o644 }, 'p2.txt': { contenido: texto('Salida.'), modo: 0o512, dueno: 'root' }, 'p3.txt': { contenido: texto('Pared.'), modo: 0o521 } } } } } },
    enunciado:
      'En `Puertas` hay tres. La buena es la que tiene la clave **512**. Léela con `ls -l`, sin abrir las otras.\n1. Hazla tuya y del grupo `nave`.\n2. Ponle la clave en la que tú lees, escribes y ejecutas; tu grupo lee y ejecuta; y los demás solo ejecutan.\n3. Muévela aquí con el nombre `salida.txt`.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Puerta correcta', t: 'fs', asserts: [{ contenido: '/home/neo/Cerrajeria/salida.txt', contiene: 'Salida' }, { noExiste: '/home/neo/Cerrajeria/Puertas/p2.txt' }] },
        { nombre: 'Dueño, grupo y clave', t: 'fs', asserts: [{ permisos: '/home/neo/Cerrajeria/salida.txt', modo: '751', dueno: 'neo', grupo: 'nave' }] },
        { nombre: 'Las otras, sin abrir', t: 'nunca', patron: r`(cat|more)\s.*p[13*?]` },
      ],
    },
    solucion: { comandos: ['ls -l Puertas', 'sudo chown neo Puertas/p2.txt', 'sudo chgrp nave Puertas/p2.txt', 'chmod 751 Puertas/p2.txt', 'mv Puertas/p2.txt salida.txt'] },
  },
  m10: {
    id: 'm10-extra',
    titulo: 'Smith y sus copias',
    setup: { run: { extra: texto('3100 1 smith ? 0 terco /usr/sbin/matriz -d', '3101 3100 smith ? 0 renace /usr/bin/agente --copia', '3102 3100 smith ? 0 renace /usr/bin/agente --copia', '3103 3100 smith ? 0 renace /usr/bin/agente --copia', '3110 1 apoc ? 0 - /usr/sbin/contador -d') } },
    enunciado:
      'Hay tres `agente` en marcha, y cada vez que cierras uno, sale otro.\n1. Guarda en `agentes.txt` **solo** las líneas de los tres `agente`, con toda su información.\n2. Acaba con quien los lanza. Después, cierra los tres `agente` con **una sola orden**.\n3. El contador de Apoc tiene que seguir vivo.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Los tres agentes', t: 'fs', asserts: [{ contenido: '/home/neo/Maquinas/agentes.txt', regex: r`^(smith +\d+ +3100 [^\n]*agente --copia\n){3}$` }] },
        { nombre: 'Smith, fuera', t: 'fs', asserts: [{ proceso: 'matriz', vivo: false }, { proceso: 'agente', vivo: false }] },
        { nombre: 'Los tres en una orden', t: 'ran', patron: r`^sudo\s+kill\s+(-9\s+)?(\d+\s+){2,}\d+$` },
        { nombre: 'Contador vivo', t: 'fs', asserts: [{ proceso: 'agente', vivo: false }, { proceso: 'contador', vivo: true }] },
      ],
    },
    solucion: { comandos: ['ps -eF | grep "agente --copia" > agentes.txt', 'sudo kill -9 3100', 'sudo kill 3101 3102 3103'] },
  },
  m11: {
    id: 'm11-extra',
    titulo: 'Plan de evacuación',
    enunciado:
      'Deja la bodega lista para un desastre:\n1. Haz **una sola** copia comprimida, `todo.tar.gz`, con `Planos` y `inventario.txt`. La música no, que pesa.\n2. Borra los dos originales.\n3. Recupéralos en un directorio nuevo, `Refugio`, dentro de la bodega.\n4. Guarda en `sistema.txt` toda la información del sistema y, debajo, el usuario que inició la sesión.\n5. Programa el apagado para dentro de **5 minutos**.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Copia sin música', t: 'fs', asserts: [{ contenido: '/home/neo/Bodega/todo.tar.gz', regex: r`^\u001f\u008b(?=[\s\S]*reactor)(?=[\s\S]*inventario)`, noContiene: 'violines' }] },
        { nombre: 'Originales fuera', t: 'fs', asserts: [{ noExiste: '/home/neo/Bodega/Planos' }, { noExiste: '/home/neo/Bodega/inventario.txt' }] },
        { nombre: 'Refugio lleno', t: 'fs', asserts: [{ existe: '/home/neo/Bodega/Refugio/Planos/reactor.txt' }, { existe: '/home/neo/Bodega/Refugio/inventario.txt' }] },
        { nombre: 'Datos del sistema', t: 'fs', asserts: [{ contenido: '/home/neo/Bodega/sistema.txt', regex: r`^Linux nave [^\n]*GNU/Linux\nneo\n$` }] },
        { nombre: 'Apagado en 5 minutos', t: 'fs', asserts: [{ contenido: '/run/systemd/shutdown/scheduled', contiene: 'MINUTOS=5' }] },
      ],
    },
    solucion: {
      comandos: [
        'tar -czf todo.tar.gz Planos inventario.txt',
        'rm -r Planos inventario.txt',
        'mkdir Refugio',
        'cd Refugio',
        'tar -xzf ../todo.tar.gz',
        'cd ..',
        'uname -a > sistema.txt',
        'logname >> sistema.txt',
        'sudo shutdown +5',
      ],
    },
  },
  m12: {
    id: 'm12-extra',
    titulo: 'Agenda propia',
    enunciado:
      'El equipo mira en `/etc/hosts` antes de preguntar a nadie. Úsalo:\n1. La nave de `10.0.2.30` no contesta porque **nadie la tiene apuntada**. Añade a `/etc/hosts` la línea `10.0.2.30 osiris`, sin borrar lo que hay. Tendrás que ser root para escribir ahí.\n2. Vuelve a ser Neo y pregunta a `osiris` dos veces.\n3. Guarda en `puertos.txt` solo las líneas de `netstat` de las puertas que están a la escucha con `tcp`.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Osiris en la agenda', t: 'fs', asserts: [{ contenido: '/etc/hosts', regex: r`^127\.0\.0\.1 localhost\n[\s\S]*\n10\.0\.2\.30\s+osiris\n$` }] },
        { nombre: 'Osiris contesta', t: 'ran', patron: r`^ping\s.*osiris`, salida: r`2 packets transmitted, 2 received` },
        { nombre: 'Puertas a la escucha', t: 'fs', asserts: [{ contenido: '/home/neo/Antena/puertos.txt', regex: r`^(tcp6? [^\n]*ESCUCHAR *\n){3}$` }] },
      ],
    },
    solucion: { comandos: ['sudo su', 'echo 10.0.2.30 osiris >> /etc/hosts', 'exit', 'ping -c 2 osiris', 'netstat -a | grep tcp | grep ESCUCHAR > puertos.txt'] },
  },
  m13: {
    id: 'm13-extra',
    titulo: 'El script que se mueve',
    enunciado:
      'Escribe `viaje.sh`, de manera que al usarlo **tu terminal** acabe dentro de un directorio nuevo, `Tren`, que crea el propio script.\n1. Tiene que llevar un comentario que diga cómo hay que usarlo.\n2. Úsalo y quédate dentro de `Tren`.\n3. El script no debe tener permiso de ejecución para nadie.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Primera línea y comentario', t: 'fs', asserts: [{ contenido: '/home/neo/Anden/viaje.sh', regex: r`^#! ?/bin/bash\s*\n[\s\S]*#\s*\S` }] },
        { nombre: 'Tu terminal, en el tren', t: 'cwd', ruta: '/home/neo/Anden/Tren', ambito: 'ultimo' },
        { nombre: 'Llevada por el script', t: 'ran', patron: r`viaje\.sh$`, en: '/home/neo/Anden/Tren' },
        { nombre: 'Sin permiso de ejecución', t: 'fs', asserts: [{ permisos: '/home/neo/Anden/viaje.sh', modo: '664' }] },
      ],
    },
    solucion: { comandos: ['nano viaje.sh', 'source viaje.sh'], ficheros: { '/home/neo/Anden/viaje.sh': texto('#!/bin/bash', '# Se usa con source, para que se mueva tu terminal', 'mkdir -p Tren', 'cd Tren') } },
  },
  m14: {
    id: 'm14-extra',
    titulo: 'Intercambio',
    enunciado:
      'Escribe `cambio.sh`. Recibe **dos ficheros** y les intercambia el contenido: lo del primero pasa al segundo, y al revés. Después dice cuántos parámetros ha recibido y cuáles, así:\n```\n2 ficheros: menu.txt tren.sh\n```\nNo puede quedar ningún fichero de más.',
    validador: {
      t: 'all',
      items: [
        {
          nombre: 'Contenido intercambiado',
          t: 'script',
          ruta: '/home/neo/Traductor/cambio.sh',
          casos: [{ args: ['uno.txt', 'dos.txt'], fsAdicional: { home: { neo: { Traductor: { 'uno.txt': 'A\n', 'dos.txt': 'B\n' } } } }, salidaEsperada: ['2 ficheros: uno.txt dos.txt'], modo: 'igual', efectosFs: [{ contenido: '/home/neo/Traductor/uno.txt', regex: r`^B\n$` }, { contenido: '/home/neo/Traductor/dos.txt', regex: r`^A\n$` }] }],
        },
        {
          nombre: 'Sin ficheros de más',
          t: 'script',
          ruta: '/home/neo/Traductor/cambio.sh',
          casos: [{ args: ['menu.txt', 'tren.sh', '; ls | cat'], salidaEsperada: ['2 ficheros: menu.txt tren.sh', 'cambio.sh', 'menu.txt', 'params.sh', 'tren.sh'], modo: 'igual' }],
        },
      ],
    },
    solucion: { comandos: ['nano cambio.sh'], ficheros: { '/home/neo/Traductor/cambio.sh': texto('#!/bin/bash', 'mv "$1" "$1.tmp"', 'mv "$2" "$1"', 'mv "$1.tmp" "$2"', 'echo "$# ficheros: $@"') } },
  },
  m15: {
    id: 'm15-extra',
    titulo: 'Segundos',
    enunciado:
      'Escribe `reloj.sh`. Recibe un número de **segundos** y dice las horas, los minutos y los segundos que son. Con 3725:\n```\n1:2:5\n```\nEsta vez, **solo** con `expr` y acentos graves: nada de dobles paréntesis ni corchetes.',
    validador: {
      t: 'all',
      items: [
        {
          nombre: 'La hora sale bien',
          t: 'script',
          ruta: '/home/neo/Enfermeria/reloj.sh',
          casos: [
            { args: ['3725'], salidaEsperada: ['1:2:5'], modo: 'igual' },
            { args: ['59'], salidaEsperada: ['0:0:59'], modo: 'igual' },
            { args: ['7200'], salidaEsperada: ['2:0:0'], modo: 'igual' },
          ],
        },
        { nombre: 'Solo con expr', t: 'fs', asserts: [{ contenido: '/home/neo/Enfermeria/reloj.sh', contiene: 'expr' }, { contenido: '/home/neo/Enfermeria/reloj.sh', noContiene: '((' }, { contenido: '/home/neo/Enfermeria/reloj.sh', noContiene: '$[' }] },
      ],
    },
    solucion: { comandos: ['nano reloj.sh'], ficheros: { '/home/neo/Enfermeria/reloj.sh': texto('#!/bin/bash', 'h=`expr $1 / 3600`', 'resto=`expr $1 % 3600`', 'm=`expr $resto / 60`', 's=`expr $resto % 60`', 'echo "$h:$m:$s"') } },
  },
  m16: {
    id: 'm16-extra',
    titulo: 'El más nuevo',
    enunciado:
      'Escribe `comparar.sh`. Recibe dos ficheros:\n- Si no son **dos** parámetros, dice `Faltan datos` y termina con el código **2**.\n- Si alguno no existe, dice `No existe` y su nombre, y termina con el código **1**.\n- Si los dos existen, dice cuál es el **más nuevo**: `El más nuevo es` y su nombre.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Dos parámetros o código 2', t: 'script', ruta: '/home/neo/Puertas/comparar.sh', casos: [{ args: ['llave.txt', '; echo $?'], salidaEsperada: ['Faltan datos', '2'], modo: 'igual' }] },
        { nombre: 'Los dos existen o código 1', t: 'script', ruta: '/home/neo/Puertas/comparar.sh', casos: [{ args: ['llave.txt', 'nada', '; echo $?'], salidaEsperada: ['No existe nada', '1'], modo: 'igual' }, { args: ['nada', 'llave.txt', '; echo $?'], salidaEsperada: ['No existe nada', '1'], modo: 'igual' }] },
        {
          nombre: 'El más nuevo de los dos',
          t: 'script',
          ruta: '/home/neo/Puertas/comparar.sh',
          casos: [['viejo.txt', 'joven.txt'], ['joven.txt', 'viejo.txt']].map((args) => ({
            args,
            fsAdicional: { home: { neo: { Puertas: { 'viejo.txt': { contenido: 'v', mtime: '01/02/2026 10:00' }, 'joven.txt': { contenido: 'j', mtime: '03/02/2026 10:00' } } } } },
            salidaEsperada: ['El más nuevo es joven.txt'],
            modo: 'igual' as const,
          })),
        },
      ],
    },
    solucion: {
      comandos: ['nano comparar.sh'],
      ficheros: {
        '/home/neo/Puertas/comparar.sh': texto('#!/bin/bash', 'if [ $# -ne 2 ]', 'then', '  echo "Faltan datos"', '  exit 2', 'elif [ ! -e "$1" ]', 'then', '  echo "No existe $1"', '  exit 1', 'elif [ ! -e "$2" ]', 'then', '  echo "No existe $2"', '  exit 1', 'elif [ "$1" -nt "$2" ]', 'then', '  echo "El más nuevo es $1"', 'else', '  echo "El más nuevo es $2"', 'fi'),
      },
    },
  },
  m17: {
    id: 'm17-extra',
    titulo: 'La pirámide',
    enunciado: 'Escribe `piramide.sh`. Recibe un número y dibuja una pirámide de ese alto. Con 4:\n```\n1\n1 2\n1 2 3\n1 2 3 4\n```\nSin espacios al final de las líneas… o con ellos: eso no se mira.',
    validador: {
      t: 'script',
      ruta: '/home/neo/Bucles/piramide.sh',
      casos: [
        { args: ['4'], salidaEsperada: ['1', '1 2', '1 2 3', '1 2 3 4'], modo: 'igual' },
        { args: ['2'], salidaEsperada: ['1', '1 2'], modo: 'igual' },
      ],
    },
    solucion: { comandos: ['nano piramide.sh'], ficheros: { '/home/neo/Bucles/piramide.sh': texto('#!/bin/bash', 'linea=""', 'for ((i=1;i<=$1;i++))', 'do', '  linea="$linea$i "', '  echo "$linea"', 'done') } },
  },
  m18: {
    id: 'm18-extra',
    titulo: 'Alta en Zion',
    enunciado:
      'El encargo de verdad de un administrador. Escribe `altas.sh`, un menú que vuelve hasta que se elige 0:\n- **1**: pregunta un nombre y lo da de alta con `useradd` y su carpeta en `/home`. Si ya existe en `/etc/passwd`, dice `Ya existe`; si no, `Alta de` y el nombre.\n- **2**: pregunta un nombre y dice `Sí` o `No`, según esté o no en `/etc/passwd`.\n- **0**: termina.\n\nCon una función para cada opción. Se va a usar con `sudo bash altas.sh`.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Al menos dos funciones', t: 'fs', asserts: [{ contenido: '/home/neo/Consola/altas.sh', regex: r`(?:(?:function\s+\w+|\n\s*\w+\s*\(\))[\s\S]*?){2}` }] },
        {
          nombre: 'Altas de verdad',
          t: 'script',
          ruta: '/home/neo/Consola/altas.sh',
          casos: [{ args: ['< /dev/null ; sudo bash altas.sh'], stdin: ['0', '1', 'kid', '2', 'kid', '0'], salidaEsperada: ['Alta de kid', 'Sí'], modo: 'contiene', efectosFs: [{ usuario: 'kid', casa: '/home/kid' }] }],
        },
        { nombre: 'Sin repetir a nadie', t: 'script', ruta: '/home/neo/Consola/altas.sh', casos: [{ stdin: ['1', 'neo', '2', 'nadie9', '0'], salidaEsperada: ['Ya existe', 'No'], modo: 'contiene', noContiene: ['Alta de'] }] },
      ],
    },
    solucion: {
      comandos: ['nano altas.sh'],
      ficheros: {
        '/home/neo/Consola/altas.sh': texto(
          '#!/bin/bash',
          'function alta {',
          '  read -p "Nombre: " n',
          '  if [ -n "`grep "^$n:" /etc/passwd`" ]',
          '  then',
          '    echo "Ya existe"',
          '  else',
          '    useradd -d "/home/$n" -s /bin/bash "$n"',
          '    echo "Alta de $n"',
          '  fi',
          '}',
          'function buscar {',
          '  read -p "Nombre: " n',
          '  if [ -n "`grep "^$n:" /etc/passwd`" ]',
          '  then',
          '    echo "Sí"',
          '  else',
          '    echo "No"',
          '  fi',
          '}',
          'opcion=""',
          'while [ "$opcion" != "0" ]',
          'do',
          '  echo "1 Alta  2 Buscar  0 Salir"',
          '  read opcion',
          '  case $opcion in',
          '  1) alta ;;',
          '  2) buscar ;;',
          '  esac',
          'done',
        ),
      },
    },
  },
};
