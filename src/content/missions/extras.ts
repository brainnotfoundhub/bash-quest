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
};
