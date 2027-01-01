// La Prueba final: tareas en 5 niveles, cada una con su propio escenario. Un nivel por bloque y el último, con todo.

import { carpeta, conGente, texto } from './missions/sistema';
import { type TareaPrueba, type VfsSeed, r } from './missions/types';

export const NIVELES_PRUEBA = ['La terminal', 'Las puertas', 'El equipo', 'Los scripts', 'Todo a la vez'] as const;

/** Escenario común: cada tarea le añade lo suyo. */
export const BASE_PRUEBA: VfsSeed = conGente(
  {},
  { trinity: { uid: 1002, grupos: ['nave'] }, mouse: { uid: 1003, grupos: ['nave'] }, cypher: { uid: 1004, grupos: ['nave', 'cocina'] } },
  { nave: 1005, cocina: 1006, puente: 1007 },
  { home: { cypher: carpeta({ dueno: 'cypher' }, { 'receta.txt': { contenido: texto('Filete. Poco hecho.'), dueno: 'cypher' } }) } },
);

const H = '/home/neo';
/** Lo que cada tarea pone en la carpeta de Neo. */
const casa = (neo: VfsSeed): VfsSeed => ({ home: { neo } });

export const TAREAS_PRUEBA: readonly TareaPrueba[] = [
  // ── Nivel 1 · La terminal (misiones 1 a 5) ───────────────
  {
    id: '1.1',
    nivel: 1,
    cwd: H,
    enunciado: 'Crea el directorio `Base` y, dentro, `Norte` y `Sur`. Después, entra en `Sur`.',
    validador: { t: 'all', items: [{ t: 'fs', asserts: [{ esCarpeta: `${H}/Base/Norte` }, { esCarpeta: `${H}/Base/Sur` }] }, { t: 'cwd', ruta: `${H}/Base/Sur`, ambito: 'ultimo' }] },
    solucion: { comandos: ['mkdir -p Base/Norte Base/Sur', 'cd Base/Sur'] },
  },
  {
    id: '1.2',
    nivel: 1,
    cwd: `${H}/Muelle`,
    setup: casa({ Muelle: { 'carga1.txt': 'a\n', 'carga2.txt': 'b\n', 'carga10.txt': 'c\n', 'lista.txt': 'd\n', Almacen: {} } }),
    enunciado: 'Copia a `Almacen` los ficheros `carga1.txt` y `carga2.txt`, y ninguno más. Después, cambia el nombre de `lista.txt` por `carga.txt`.',
    validador: { t: 'fs', asserts: [{ arbolIgual: `${H}/Muelle/Almacen`, esperado: { 'carga1.txt': '', 'carga2.txt': '' } }, { existe: `${H}/Muelle/carga1.txt` }, { contenido: `${H}/Muelle/carga.txt`, contiene: 'd' }, { noExiste: `${H}/Muelle/lista.txt` }] },
    solucion: { comandos: ['cp carga?.txt Almacen', 'mv lista.txt carga.txt'] },
  },
  {
    id: '1.3',
    nivel: 1,
    cwd: `${H}/Cubierta`,
    setup: casa({ Cubierta: { '.codigo.txt': texto('0909'), Trastos: { Cajas: { 'clavo.txt': 'x\n' } }, 'plano.txt': 'x\n' }, Seguro: {} }),
    enunciado: 'En `Cubierta` hay un fichero **oculto**. Muévelo a `~/Seguro`, con el nombre `codigo.txt`, para que se vea. Después, borra `Trastos` con todo lo que tiene.',
    validador: { t: 'fs', asserts: [{ contenido: `${H}/Seguro/codigo.txt`, contiene: '0909' }, { noExiste: `${H}/Cubierta/.codigo.txt` }, { noExiste: `${H}/Cubierta/Trastos` }, { existe: `${H}/Cubierta/plano.txt` }] },
    solucion: { comandos: ['ls -a', 'mv .codigo.txt ~/Seguro/codigo.txt', 'rm -r Trastos'] },
  },
  {
    id: '1.4',
    nivel: 1,
    cwd: H,
    setup: casa({ 'registro.txt': texto('Trinity entrada', 'Mouse error', 'Apoc salida', 'Cypher Error', 'Apoc error', 'Switch entrada') }),
    enunciado: 'Guarda en `errores.txt` las líneas de `registro.txt` que hablan de un **error**, escrito con mayúscula o sin ella, y **ordenadas**.',
    validador: { t: 'fs', asserts: [{ contenido: `${H}/errores.txt`, regex: r`^Apoc error\nCypher Error\nMouse error\n$` }] },
    solucion: { comandos: ['grep -i error registro.txt | sort > errores.txt'] },
  },
  {
    id: '1.5',
    nivel: 1,
    cwd: H,
    setup: casa({ Archivo: { '2025': { Enero: {}, Marzo: { Otros: { 'llave.txt': texto('La cuchara no existe.') } } }, '2026': { Enero: { 'llaves.txt': 'x\n' } } } }),
    enunciado: 'En algún lugar de `Archivo` hay un `llave.txt`. Copia ese fichero a tu carpeta personal y **añádele** al final una línea que diga `Encontrada`.',
    validador: { t: 'fs', asserts: [{ contenido: `${H}/llave.txt`, regex: r`^La cuchara no existe\.\nEncontrada\n$` }, { existe: `${H}/Archivo/2025/Marzo/Otros/llave.txt` }] },
    solucion: { comandos: ['find Archivo -name llave.txt', 'cp Archivo/2025/Marzo/Otros/llave.txt .', 'echo Encontrada >> llave.txt'] },
  },

  // ── Nivel 2 · Las puertas (misiones 6 a 9) ───────────────
  {
    id: '2.1',
    nivel: 2,
    cwd: H,
    enunciado: 'Guarda en `trinity.txt` el número y los grupos de `trinity` y, debajo, su línea de `/etc/shadow`.',
    validador: { t: 'fs', asserts: [{ contenido: `${H}/trinity.txt`, regex: r`^uid=1002\(trinity\)[^\n]*\ntrinity:[^\n]*\n$` }] },
    solucion: { comandos: ['id trinity > trinity.txt', 'sudo grep trinity /etc/shadow >> trinity.txt'] },
  },
  {
    id: '2.2',
    nivel: 2,
    cwd: H,
    enunciado: 'Crea el grupo `zion`. Después, da de alta a `kid`: su carpeta personal será `/home/kid`, usará `/bin/bash` y estará en el grupo `zion`.',
    validador: { t: 'fs', asserts: [{ hayGrupo: 'zion' }, { usuario: 'kid', casa: '/home/kid', shell: '/bin/bash', grupos: ['zion'] }] },
    solucion: { comandos: ['sudo groupadd zion', 'sudo useradd -d /home/kid -s /bin/bash --group zion kid'] },
  },
  {
    id: '2.3',
    nivel: 2,
    cwd: `${H}/Puerta`,
    setup: casa({ Puerta: { 'plan.txt': 'x\n', 'abrir.sh': '#!/bin/bash\n', Sala: carpeta({ modo: 0o777 }) } }),
    enunciado: 'Deja los permisos así:\n- `plan.txt`: `-rw-r-----`\n- `abrir.sh`: `-rwxr-x--x`\n- `Sala`: `drwxr-xr-x`',
    validador: { t: 'fs', asserts: [{ permisos: `${H}/Puerta/plan.txt`, modo: '640' }, { permisos: `${H}/Puerta/abrir.sh`, modo: '751' }, { permisos: `${H}/Puerta/Sala`, modo: '755' }] },
    solucion: { comandos: ['chmod 640 plan.txt', 'chmod 751 abrir.sh', 'chmod 755 Sala'] },
  },
  {
    id: '2.4',
    nivel: 2,
    cwd: H,
    enunciado: 'Copia aquí `/home/cypher/receta.txt`. La copia tiene que ser de `trinity` y del grupo `nave`: ella y el grupo la leen y la escriben, y los demás, **nada**.',
    validador: { t: 'fs', asserts: [{ contenido: `${H}/receta.txt`, contiene: 'Filete' }, { permisos: `${H}/receta.txt`, modo: '660', dueno: 'trinity', grupo: 'nave' }] },
    solucion: { comandos: ['sudo cp /home/cypher/receta.txt .', 'sudo chmod 660 receta.txt', 'sudo chgrp nave receta.txt', 'sudo chown trinity receta.txt'] },
  },
  {
    id: '2.5',
    nivel: 2,
    cwd: H,
    enunciado: '`mouse` pasa a estar también en el grupo `puente`, **sin dejar** los que tiene. `cypher` se va: borra su cuenta con todo lo suyo, y borra el grupo `cocina`.',
    validador: { t: 'fs', asserts: [{ usuario: 'mouse', grupos: ['nave', 'puente'] }, { noHayUsuario: 'cypher' }, { noExiste: '/home/cypher' }, { noHayGrupo: 'cocina' }, { hayGrupo: 'nave' }] },
    solucion: { comandos: ['sudo usermod -aG puente mouse', 'sudo userdel -r cypher', 'sudo groupdel cocina'] },
  },

  // ── Nivel 3 · El equipo (misiones 10 a 12) ───────────────
  {
    id: '3.1',
    nivel: 3,
    cwd: H,
    setup: { run: { extra: texto('3010 1 neo pts/1 0 - /usr/bin/bomba', '3020 1 mouse pts/2 40 terco /usr/bin/taladro --turbo', '3031 1 trinity pts/2 0 - /usr/bin/radar') } },
    enunciado: 'Guarda en `procesos.txt` la lista de **todos** los procesos con **toda** la información. Después, cierra `taladro`, que no hace caso a la primera, y deja los demás en marcha.',
    validador: { t: 'fs', asserts: [{ contenido: `${H}/procesos.txt`, regex: r`^UID +PID +PPID[\s\S]*init[\s\S]*taladro --turbo` }, { proceso: 'taladro', vivo: false }, { proceso: 'bomba', vivo: true }, { proceso: 'radar', vivo: true }] },
    solucion: { comandos: ['ps -eF > procesos.txt', 'sudo kill -9 3020'] },
  },
  {
    id: '3.2',
    nivel: 3,
    cwd: `${H}/Bodega`,
    setup: casa({ Bodega: { Motor: { 'pieza.txt': 'x'.repeat(9000), Tubos: { 'tubo.txt': 'x\n' } }, 'notas.txt': 'x\n' } }),
    enunciado: 'Guarda en `disco.txt` cómo están los discos, con los tamaños escritos para personas, y añade debajo lo que ocupa **en total** `Motor`, también para personas.',
    validador: { t: 'fs', asserts: [{ contenido: `${H}/Bodega/disco.txt`, regex: r`^S\.ficheros +Tamaño[\s\S]*% /\n[\s\S]*\n24K\t(\./)?Motor/?\n$` }] },
    solucion: { comandos: ['df -h > disco.txt', 'du -sh Motor >> disco.txt'] },
  },
  {
    id: '3.3',
    nivel: 3,
    cwd: `${H}/Bodega`,
    setup: casa({ Bodega: { Motor: { 'pieza.txt': texto('Bobina.'), Tubos: { 'tubo.txt': 'x\n' } } } }),
    enunciado: 'Haz con `tar` una copia **comprimida** de `Motor` que se llame `motor.tar.gz`. Después, extráela dentro de un directorio nuevo, `Copia`.',
    validador: { t: 'fs', asserts: [{ contenido: `${H}/Bodega/motor.tar.gz`, regex: r`^\u001f\u008b` }, { contenido: `${H}/Bodega/Copia/Motor/pieza.txt`, contiene: 'Bobina' }, { existe: `${H}/Bodega/Copia/Motor/Tubos/tubo.txt` }, { existe: `${H}/Bodega/Motor/pieza.txt` }] },
    solucion: { comandos: ['tar -czf motor.tar.gz Motor', 'mkdir Copia', 'cd Copia', 'tar -xzf ../motor.tar.gz'] },
  },
  {
    id: '3.4',
    nivel: 3,
    cwd: H,
    setup: { run: { 'red-caida': '' }, etc: { hosts: { contenido: texto('127.0.0.1 localhost', '127.0.1.1 nave', '10.0.2.20 zion'), dueno: 'root' } } },
    enunciado: 'No hay red. Arréglalo. Después, guarda en `zion.txt` la respuesta de `zion` a **tres** llamadas y, en `camino.txt`, los saltos que hay hasta `google.com`.',
    validador: { t: 'fs', asserts: [{ noExiste: '/run/red-caida' }, { contenido: `${H}/zion.txt`, regex: r`3 packets transmitted, 3 received` }, { contenido: `${H}/camino.txt`, regex: r`^traceroute to google\.com[\s\S]*_gateway` }] },
    solucion: { comandos: ['sudo ifconfig enp0s3 up', 'ping -c 3 zion > zion.txt', 'traceroute google.com > camino.txt'] },
  },
  {
    id: '3.5',
    nivel: 3,
    cwd: H,
    setup: { var: { lib: { dpkg: { instalados: texto('net-tools', 'ncal', 'nano') } } } },
    enunciado: 'Instala el paquete `whois`. Guarda en `ficha.txt` **solo** la línea de la ficha de `google.com` que dice cuándo se creó. Por último, programa el apagado para dentro de **20 minutos**.',
    validador: { t: 'fs', asserts: [{ contenido: '/var/lib/dpkg/instalados', contiene: 'whois' }, { contenido: `${H}/ficha.txt`, regex: r`^ *Creation Date:[^\n]*\n$` }, { contenido: '/run/systemd/shutdown/scheduled', contiene: 'MINUTOS=20' }] },
    solucion: { comandos: ['sudo apt-get update', 'sudo apt-get install whois', 'whois google.com | grep Creation > ficha.txt', 'sudo shutdown +20'] },
  },

  // ── Nivel 4 · Los scripts (misiones 13 a 17) ─────────────
  {
    id: '4.1',
    nivel: 4,
    cwd: H,
    enunciado: 'Escribe `estado.sh`. Empieza por la línea que toca, dice `Estado de la nave` y después, con órdenes, tu **usuario** y el **directorio** en el que estás. Que lo pueda ejecutar cualquiera. Ejecútalo con `./`.',
    validador: {
      t: 'all',
      items: [
        { t: 'fs', asserts: [{ contenido: `${H}/estado.sh`, regex: r`^#! ?/bin/bash\s*\n` }, { permisos: `${H}/estado.sh`, modo: '775' }] },
        { t: 'script', ruta: `${H}/estado.sh`, casos: [{ salidaEsperada: ['Estado de la nave', 'neo', H], modo: 'igual' }] },
        { t: 'ran', patron: r`^\./estado\.sh$`, salida: 'Estado de la nave' },
      ],
    },
    solucion: { comandos: ['nano estado.sh', 'chmod +x estado.sh', './estado.sh'], ficheros: { [`${H}/estado.sh`]: texto('#!/bin/bash', 'echo "Estado de la nave"', 'whoami', 'pwd') } },
  },
  {
    id: '4.2',
    nivel: 4,
    cwd: H,
    enunciado: 'Escribe `turno.sh`. Recibe un **nombre** como parámetro y pregunta la **hora**. Con `Apoc` y `22`, dice:\n```\nApoc empieza a las 22\n```',
    validador: {
      t: 'script',
      ruta: `${H}/turno.sh`,
      casos: [
        { args: ['Apoc'], stdin: ['22'], salidaEsperada: ['Apoc empieza a las 22'], modo: 'contiene' },
        { args: ['Switch'], stdin: ['7'], salidaEsperada: ['Switch empieza a las 7'], modo: 'contiene' },
      ],
    },
    solucion: { comandos: ['nano turno.sh'], ficheros: { [`${H}/turno.sh`]: texto('#!/bin/bash', 'read -p "Hora: " h', 'echo "$1 empieza a las $h"') } },
  },
  {
    id: '4.3',
    nivel: 4,
    cwd: H,
    enunciado: 'Escribe `cajas.sh`. Recibe cuántas **latas** hay y cuántas **caben en una caja**. Dice cuántas cajas se llenan y cuántas latas sobran. Con 50 y 12:\n```\nCajas: 4\nSobran: 2\n```',
    validador: {
      t: 'script',
      ruta: `${H}/cajas.sh`,
      casos: [
        { args: ['50', '12'], salidaEsperada: ['Cajas: 4', 'Sobran: 2'], modo: 'igual' },
        { args: ['30', '6'], salidaEsperada: ['Cajas: 5', 'Sobran: 0'], modo: 'igual' },
      ],
    },
    solucion: { comandos: ['nano cajas.sh'], ficheros: { [`${H}/cajas.sh`]: texto('#!/bin/bash', 'echo "Cajas: $(($1 / $2))"', 'echo "Sobran: $(($1 % $2))"') } },
  },
  {
    id: '4.4',
    nivel: 4,
    cwd: H,
    enunciado: 'Escribe `nota.sh`. Recibe una nota del 0 al 10:\n- Menos de 5: `Suspenso`.\n- De 5 a 8: `Aprobado`.\n- 9 o 10: `Sobresaliente`.',
    validador: { t: 'script', ruta: `${H}/nota.sh`, casos: ([['0', 'Suspenso'], ['4', 'Suspenso'], ['5', 'Aprobado'], ['8', 'Aprobado'], ['9', 'Sobresaliente'], ['10', 'Sobresaliente']] as const).map(([n, t]) => ({ args: [n], salidaEsperada: [t], modo: 'igual' as const })) },
    solucion: { comandos: ['nano nota.sh'], ficheros: { [`${H}/nota.sh`]: texto('#!/bin/bash', 'if [ $1 -lt 5 ]', 'then', '  echo "Suspenso"', 'elif [ $1 -lt 9 ]', 'then', '  echo "Aprobado"', 'else', '  echo "Sobresaliente"', 'fi') } },
  },
  {
    id: '4.5',
    nivel: 4,
    cwd: H,
    enunciado: 'Escribe `celdas.sh`. Recibe un número y crea tantos directorios como diga: `Celda1`, `Celda2`… Al terminar, dice `Listo`.',
    validador: {
      t: 'script',
      ruta: `${H}/celdas.sh`,
      casos: [
        { args: ['3'], salidaEsperada: ['Listo'], modo: 'igual', efectosFs: [{ esCarpeta: `${H}/Celda1` }, { esCarpeta: `${H}/Celda3` }, { noExiste: `${H}/Celda4` }] },
        { args: ['12'], salidaEsperada: ['Listo'], modo: 'igual', efectosFs: [{ esCarpeta: `${H}/Celda12` }, { noExiste: `${H}/Celda13` }] },
      ],
    },
    solucion: { comandos: ['nano celdas.sh'], ficheros: { [`${H}/celdas.sh`]: texto('#!/bin/bash', 'for i in `seq 1 $1`', 'do', '  mkdir Celda$i', 'done', 'echo "Listo"') } },
  },

  // ── Nivel 5 · Todo a la vez ──────────────────────────────
  {
    id: '5.1',
    nivel: 5,
    cwd: H,
    setup: casa({ 'suma.sh': { contenido: texto('#!/bin/bash', '# Suma los números de 1 a 4', 'total = 0', 'for i in 1 2 3 4', 'do', '  total=$((total + 1))', 'done', 'if [ $total -gt 5]', 'then', '  echo "Total: $total"', 'fi'), modo: 0o600 } }),
    enunciado: '`suma.sh` tiene que sumar los números del 1 al 4 y decir `Total: 10`. Tiene **tres** fallos. Arréglalo sin quitar el bucle ni el `if`, haz que solo **su dueño** pueda ejecutarlo y ejecútalo con `./`.',
    validador: {
      t: 'all',
      items: [
        { t: 'fs', asserts: [{ contenido: `${H}/suma.sh`, regex: r`for[\s\S]*done[\s\S]*if[\s\S]*fi` }, { permisos: `${H}/suma.sh`, modo: '700' }] },
        { t: 'script', ruta: `${H}/suma.sh`, casos: [{ salidaEsperada: ['Total: 10'], modo: 'igual' }] },
        { t: 'ran', patron: r`^\./suma\.sh$`, salida: 'Total: 10' },
      ],
    },
    solucion: {
      comandos: ['bash -x suma.sh', 'nano suma.sh', 'chmod u+x suma.sh', './suma.sh'],
      ficheros: { [`${H}/suma.sh`]: texto('#!/bin/bash', '# Suma los números de 1 a 4', 'total=0', 'for i in 1 2 3 4', 'do', '  total=$((total + i))', 'done', 'if [ $total -gt 5 ]', 'then', '  echo "Total: $total"', 'fi') },
    },
  },
  {
    id: '5.2',
    nivel: 5,
    cwd: `${H}/Diario`,
    setup: casa({ Diario: { 'lunes.log': 'l\n', 'martes.log': 'm\n', 'notas.txt': 'n\n' } }),
    enunciado: 'Escribe `guardar.sh`. Recibe el nombre de un directorio; si **no existe**, lo crea. Copia en él todos los ficheros `.log` y dice cuántos ha copiado. Con `bash guardar.sh Copia`:\n```\nCopiados: 2\n```',
    validador: {
      t: 'script',
      ruta: `${H}/Diario/guardar.sh`,
      casos: [
        { args: ['Copia'], salidaEsperada: ['Copiados: 2'], modo: 'igual', efectosFs: [{ arbolIgual: `${H}/Diario/Copia`, esperado: { 'lunes.log': '', 'martes.log': '' } }, { existe: `${H}/Diario/lunes.log` }] },
        { args: ['Hecha'], fsAdicional: casa({ Diario: { Hecha: {}, 'jueves.log': 'j\n' } }), salidaEsperada: ['Copiados: 3'], modo: 'igual', efectosFs: [{ existe: `${H}/Diario/Hecha/jueves.log` }] },
      ],
    },
    solucion: {
      comandos: ['nano guardar.sh'],
      ficheros: { [`${H}/Diario/guardar.sh`]: texto('#!/bin/bash', 'if [ ! -d "$1" ]', 'then', '  mkdir "$1"', 'fi', 'n=0', 'for f in *.log', 'do', '  cp "$f" "$1"', '  n=$((n + 1))', 'done', 'echo "Copiados: $n"') },
    },
  },
  {
    id: '5.3',
    nivel: 5,
    cwd: H,
    enunciado: 'Escribe `cuenta.sh`. Pregunta números, uno tras otro, y los va **sumando** hasta que alguien escribe `0`. Entonces dice el total. Con 5, 7 y 0:\n```\nTotal: 12\n```',
    validador: {
      t: 'script',
      ruta: `${H}/cuenta.sh`,
      casos: [
        { stdin: ['5', '7', '0'], salidaEsperada: ['Total: 12'], modo: 'contiene' },
        { stdin: ['1', '2', '3', '4', '0', '9'], salidaEsperada: ['Total: 10'], modo: 'contiene' },
        { stdin: ['0'], salidaEsperada: ['Total: 0'], modo: 'contiene' },
      ],
    },
    solucion: { comandos: ['nano cuenta.sh'], ficheros: { [`${H}/cuenta.sh`]: texto('#!/bin/bash', 'total=0', 'read -p "Número: " n', 'while [ $n -ne 0 ]', 'do', '  total=$((total + n))', '  read -p "Número: " n', 'done', 'echo "Total: $total"') } },
  },
  {
    id: '5.4',
    nivel: 5,
    cwd: H,
    enunciado: 'Escribe `revisar.sh` con una función `revisa` que recibe un nombre y dice si esa persona **tiene carpeta** en `/home`: `mouse: sí` o `kid: no`. El script la llama con **cada parámetro** que reciba. Si no recibe ninguno, dice `Faltan nombres` y termina con el código **1**.',
    validador: {
      t: 'all',
      items: [
        { t: 'fs', asserts: [{ contenido: `${H}/revisar.sh`, regex: r`(function\s+revisa|revisa\s*\(\))` }] },
        {
          t: 'script',
          ruta: `${H}/revisar.sh`,
          casos: [
            { args: ['mouse', 'kid', 'neo'], salidaEsperada: ['mouse: sí', 'kid: no', 'neo: sí'], modo: 'igual' },
            { args: ['; echo $?'], salidaEsperada: ['Faltan nombres', '1'], modo: 'igual' },
          ],
        },
      ],
    },
    solucion: {
      comandos: ['nano revisar.sh'],
      ficheros: { [`${H}/revisar.sh`]: texto('#!/bin/bash', 'function revisa {', '  if [ -d "/home/$1" ]', '  then', '    echo "$1: sí"', '  else', '    echo "$1: no"', '  fi', '}', 'if [ $# -eq 0 ]', 'then', '  echo "Faltan nombres"', '  exit 1', 'fi', 'for n in $@', 'do', '  revisa $n', 'done') },
    },
  },
  {
    id: '5.5',
    nivel: 5,
    cwd: `${H}/Puente`,
    setup: casa({ Puente: { 'mapa.txt': texto('Todo recto.'), 'nota.txt': texto('Fin.') } }),
    enunciado:
      'La última. Escribe `puente.sh`: un menú que vuelve a salir hasta que se elige 0, con **una función para cada opción**:\n- **1**: pregunta un fichero y lo enseña. Si no existe, dice `No existe`.\n- **2**: pregunta un fichero y hace una copia con `.bak` detrás. Dice `Copiado`.\n- **3**: pregunta dos números y dice `Producto:` y el resultado.\n- **0**: dice `Fin de la auditoría` y termina.\n- Otra cosa: `Opción incorrecta`.',
    validador: {
      t: 'all',
      items: [
        { t: 'fs', asserts: [{ contenido: `${H}/Puente/puente.sh`, regex: r`(?:(?:function\s+\w+|\n\s*\w+\s*\(\))[\s\S]*?){3}` }] },
        {
          t: 'script',
          ruta: `${H}/Puente/puente.sh`,
          casos: [
            { stdin: ['1', 'mapa.txt', '1', 'nada.txt', '0'], salidaEsperada: ['Todo recto.', 'No existe', 'Fin de la auditoría'], modo: 'contiene' },
            { stdin: ['2', 'nota.txt', '0'], salidaEsperada: ['Copiado', 'Fin de la auditoría'], modo: 'contiene', efectosFs: [{ contenido: `${H}/Puente/nota.txt.bak`, contiene: 'Fin.' }] },
            { stdin: ['3', '6', '7', '0'], salidaEsperada: ['Producto: 42', 'Fin de la auditoría'], modo: 'contiene' },
            { stdin: ['8', '0'], salidaEsperada: ['Opción incorrecta', 'Fin de la auditoría'], modo: 'contiene' },
          ],
        },
      ],
    },
    solucion: {
      comandos: ['nano puente.sh', 'bash puente.sh'],
      respuestas: ['0'],
      ficheros: {
        [`${H}/Puente/puente.sh`]: texto(
          '#!/bin/bash',
          'function ver {',
          '  read -p "Fichero: " f',
          '  if [ -e "$f" ]',
          '  then',
          '    cat "$f"',
          '  else',
          '    echo "No existe"',
          '  fi',
          '}',
          'function copiar {',
          '  read -p "Fichero: " f',
          '  cp "$f" "$f.bak"',
          '  echo "Copiado"',
          '}',
          'function multiplicar {',
          '  read -p "Primero: " a',
          '  read -p "Segundo: " b',
          '  echo "Producto: $((a * b))"',
          '}',
          'o=""',
          'while [ "$o" != "0" ]',
          'do',
          '  echo "1 Ver  2 Copiar  3 Multiplicar  0 Salir"',
          '  read o',
          '  case $o in',
          '  1) ver ;;',
          '  2) copiar ;;',
          '  3) multiplicar ;;',
          '  0) echo "Fin de la auditoría" ;;',
          '  *) echo "Opción incorrecta" ;;',
          '  esac',
          'done',
        ),
      },
    },
  },
];
