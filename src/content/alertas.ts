// Alerta roja: retos cortos que toda la clase resuelve a la vez. Uno por misión; cada uno pide solo
// lo que enseña hasta esa misión y parte de su escenario, así que el profesor puede lanzar los de
// las misiones que ya tenga abiertas. El enunciado dice qué se pide, nunca cómo hacerlo.

import type { IdPersonaje } from '../ui/nave/historia';
import { texto } from './missions/sistema';
import { type ExtraDef, r } from './missions/types';

export interface AlertaDef extends ExtraDef {
  /** Misión de la que toma el escenario y las órdenes. */
  mision: string;
  /** Duración propuesta; el profesor puede cambiarla al lanzarla. */
  minutos: number;
  quien: IdPersonaje;
  /** Qué está pasando, en una frase: se lee en el aviso y en el proyector. */
  aviso: string;
  /** Qué se practica, para la lista del panel. */
  practica: string;
}

export const ALERTAS: readonly AlertaDef[] = [
  {
    id: 'alerta-01',
    mision: 'm01',
    minutos: 3,
    quien: 'tanque',
    titulo: 'Identifícate',
    aviso: 'El Nodo Cero va a cortar toda conexión que no se identifique.',
    practica: 'Mostrar usuario y fecha en una línea',
    enunciado: 'En **una sola línea**, muestra tu **usuario** y, después, la **fecha** y la hora.',
    validador: { t: 'ran', patron: r`^whoami\s*;\s*date\s*;?$` },
    solucion: { comandos: ['whoami ; date'] },
  },
  {
    id: 'alerta-02',
    mision: 'm02',
    minutos: 3,
    quien: 'trinity',
    titulo: 'Punto de encuentro',
    aviso: 'Se hunde una galería. Toda la tripulación se reúne en el muelle del faro.',
    practica: 'Llegar a un directorio lejano y listarlo',
    enunciado: 'Ve a `/opt/faro/sur/muelle` y **lista** lo que hay.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Estar en el muelle', t: 'cwd', ruta: '/opt/faro/sur/muelle' },
        { nombre: 'Listar lo que hay', t: 'ran', patron: r`^ls\b`, salida: r`farol\.txt` },
      ],
    },
    solucion: { comandos: ['cd /opt/faro/sur/muelle', 'ls'] },
  },
  {
    id: 'alerta-03',
    mision: 'm03',
    minutos: 3,
    quien: 'switch',
    titulo: 'Refugio de emergencia',
    aviso: 'Las perforadoras están encima. Hace falta un refugio antes de que entren.',
    practica: 'Crear directorios anidados y comprobarlos',
    enunciado: 'En `Taller`, crea `Refugio` y, dentro, `Agua` y `Armas`. Después, enseña `Refugio` con todos sus niveles.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Refugio construido', t: 'fs', asserts: [{ esCarpeta: '/home/neo/Taller/Refugio/Agua' }, { esCarpeta: '/home/neo/Taller/Refugio/Armas' }] },
        { nombre: 'Refugio en pantalla', t: 'ran', patron: r`^ls\s.*-R|^ls\s+-R`, salida: r`Agua +Armas` },
      ],
    },
    solucion: { comandos: ['mkdir -p Refugio/Agua Refugio/Armas', 'ls -R Refugio'] },
  },
  {
    id: 'alerta-04',
    mision: 'm04',
    minutos: 4,
    quien: 'apoc',
    titulo: 'La nave arde',
    aviso: 'El fuego ha llegado a la sala de planos. Queda tiempo para un viaje.',
    practica: 'Copiar con comodín y mover un directorio',
    enunciado: 'Copia los **tres planos** a `~/Refugio` y mueve allí el directorio `Motor` entero.',
    validador: {
      t: 'all',
      items: [
        {
          nombre: 'Planos copiados',
          t: 'fs',
          asserts: ['1', '2', '10'].flatMap((n) => [{ existe: `/home/neo/Refugio/plano${n}.txt` }, { existe: `/home/neo/NaveVieja/plano${n}.txt` }]),
        },
        { nombre: 'Motor a salvo', t: 'fs', asserts: [{ existe: '/home/neo/Refugio/Motor/Piezas/bobina.txt' }, { noExiste: '/home/neo/NaveVieja/Motor' }] },
      ],
    },
    solucion: { comandos: ['cp plano* ~/Refugio', 'mv Motor ~/Refugio'] },
  },
  {
    id: 'alerta-05',
    mision: 'm05',
    minutos: 4,
    quien: 'trinity',
    titulo: 'Cazar la señal',
    aviso: 'La señal se repite ahora mismo. Hay que aislarla antes de que se apague.',
    practica: 'Filtrar un registro y guardar el resultado',
    enunciado: 'Guarda en `senal.txt` **solo** las líneas de `registro.txt` que contienen `SENAL`, y enséñalo en pantalla.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Señal guardada', t: 'fs', asserts: [{ contenido: '/home/neo/Registros/senal.txt', regex: r`^(\d\d/12 09:09 puesto4 SENAL desconocida\n){4}$` }] },
        { nombre: 'Señal en pantalla', t: 'ran', patron: r`senal\.txt$`, salida: r`SENAL desconocida` },
      ],
    },
    solucion: { comandos: ['grep SENAL registro.txt > senal.txt', 'cat senal.txt'] },
  },
  {
    id: 'alerta-06',
    mision: 'm06',
    minutos: 4,
    quien: 'arquitecto',
    titulo: 'Control de identidad',
    aviso: 'Hay un visitante sin identificar en la puerta. Presente su documentación.',
    practica: 'Leer las cuentas y usar sudo',
    enunciado: 'Guarda en `ficha.txt` tus **números y grupos** y, debajo, tu línea de `/etc/shadow`.',
    validador: { t: 'fs', asserts: [{ contenido: '/home/neo/ficha.txt', regex: r`^uid=1001\(neo\)[^\n]*\nneo:\$[^\n]*\n$` }] },
    solucion: { comandos: ['id > ficha.txt', 'sudo grep neo /etc/shadow >> ficha.txt'], respuestas: ['conejo'] },
  },
  {
    id: 'alerta-07',
    mision: 'm07',
    minutos: 4,
    quien: 'switch',
    titulo: 'Refugiados',
    aviso: 'Llega gente a la compuerta y no figura en ningún registro. Sin registro no pasan.',
    practica: 'Crear un grupo y un usuario dentro de él',
    enunciado: 'Crea el grupo `refugio`. Después, da de alta a `kid` dentro de ese grupo, y mete también a `apoc` **sin sacarlo** de la nave.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Kid registrado', t: 'fs', asserts: [{ usuario: 'kid', grupos: ['refugio'] }] },
        { nombre: 'Apoc en los dos sitios', t: 'fs', asserts: [{ usuario: 'apoc', grupos: ['refugio', 'nave'] }] },
      ],
    },
    solucion: { comandos: ['sudo groupadd refugio', 'sudo useradd --group refugio kid', 'sudo usermod -aG refugio apoc'] },
  },
  {
    id: 'alerta-08',
    mision: 'm08',
    minutos: 3,
    quien: 'smith',
    titulo: 'Cerraduras nuevas',
    aviso: 'Señor Anderson, he cerrado todas las puertas. Por su seguridad.',
    practica: 'Dar y quitar permisos con letras',
    enunciado: 'Entra en `Sala`, que está cerrada, y deja `plano.txt` de manera que **solo tú** puedas leerlo y cambiarlo.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Dentro de la sala', t: 'cwd', ruta: '/home/neo/Pasillos/Sala' },
        { nombre: 'Plano a salvo', t: 'fs', asserts: [{ permisos: '/home/neo/Pasillos/Sala/plano.txt', modo: '600' }] },
      ],
    },
    solucion: { comandos: ['chmod u+x Sala', 'cd Sala', 'chmod go-rw plano.txt'] },
  },
  {
    id: 'alerta-09',
    mision: 'm09',
    minutos: 4,
    quien: 'cerrajero',
    titulo: 'Copia de llaves',
    aviso: 'Vienen a por la llave maestra. Necesito que cambie de manos ya.',
    practica: 'Permisos con números y cambio de dueño',
    enunciado: 'Pon `llave.txt` en **640**, y que sea de `trinity` y del grupo `nave`.',
    validador: { t: 'fs', asserts: [{ permisos: '/home/neo/Cerrajeria/llave.txt', modo: '640', dueno: 'trinity', grupo: 'nave' }] },
    solucion: { comandos: ['chmod 640 llave.txt', 'sudo chown trinity llave.txt', 'sudo chgrp nave llave.txt'] },
  },
  {
    id: 'alerta-10',
    mision: 'm10',
    minutos: 4,
    quien: 'apoc',
    titulo: 'La turbina',
    aviso: 'La turbina no frena. Cinco minutos y nos quedamos sin techo.',
    practica: 'Buscar un proceso y cerrarlo por la fuerza',
    enunciado: 'Cierra el proceso `turbina`, que no hace caso, y guarda en `estado.txt` la lista de procesos de `neo` que quedan.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Turbina parada', t: 'fs', asserts: [{ proceso: 'turbina', vivo: false }] },
        { nombre: 'Estado guardado', t: 'fs', asserts: [{ contenido: '/home/neo/Maquinas/estado.txt', regex: r`PID[\s\S]*espejo`, noContiene: 'turbina' }] },
      ],
    },
    solucion: { comandos: ['ps -u neo', 'kill -9 3011', 'ps -u neo > estado.txt'] },
  },
  {
    id: 'alerta-11',
    mision: 'm11',
    minutos: 4,
    quien: 'mouse',
    titulo: 'Disco a punto de llenarse',
    aviso: 'Quedan 827 megas y Cypher está descargando recetas. ¡Hay que guardar los planos!',
    practica: 'Hacer una copia y mirar el disco',
    enunciado: 'Haz una copia de `Planos` con `tar` que se llame `planos.tar` y guarda en `disco.txt` el estado del disco, escrito para personas.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Planos en la copia', t: 'fs', asserts: [{ contenido: '/home/neo/Bodega/planos.tar', contiene: 'reactor.txt' }] },
        { nombre: 'Estado del disco', t: 'fs', asserts: [{ contenido: '/home/neo/Bodega/disco.txt', regex: r`Uso%[\s\S]*\d% /\n` }] },
      ],
    },
    solucion: { comandos: ['tar -cvf planos.tar Planos', 'df -h > disco.txt'] },
  },
  {
    id: 'alerta-12',
    mision: 'm12',
    minutos: 4,
    quien: 'tanque',
    titulo: 'Señal perdida',
    aviso: 'Se ha cortado la comunicación y Zion tiene que saber que seguimos vivos.',
    practica: 'Recuperar la red y comprobarla',
    enunciado: 'La tarjeta `enp0s3` está apagada. Enciéndela y guarda en `zion.txt` la respuesta de `zion` a **dos** llamadas.',
    setup: { run: { 'red-caida': '' } },
    validador: { t: 'fs', asserts: [{ contenido: '/home/neo/Antena/zion.txt', regex: r`2 packets transmitted, 2 received` }] },
    solucion: { comandos: ['sudo ifconfig enp0s3 up', 'ping -c 2 zion > zion.txt'] },
  },
  {
    id: 'alerta-13',
    mision: 'm13',
    minutos: 5,
    quien: 'trinity',
    titulo: 'Señal de socorro',
    aviso: 'La niña se apaga. Necesita un programa que diga algo, lo que sea, y lo necesita ahora.',
    practica: 'Escribir un script, darle permiso y ejecutarlo',
    enunciado: 'Escribe `sos.sh`, que diga `Seguimos aquí` y después el **directorio** en el que estás. Dale permiso y ejecútalo con `./`.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Primera línea: #!/bin/bash', t: 'fs', asserts: [{ contenido: '/home/neo/Anden/sos.sh', regex: r`^#! ?/bin/bash\s*\n` }] },
        { nombre: 'Ejecutado con ./', t: 'ran', patron: r`^\./sos\.sh$`, salida: r`^Seguimos aquí\n/home/neo/Anden$` },
      ],
    },
    solucion: { comandos: ['nano sos.sh', 'chmod +x sos.sh', './sos.sh'], ficheros: { '/home/neo/Anden/sos.sh': texto('#!/bin/bash', 'echo "Seguimos aquí"', 'pwd') } },
  },
  {
    id: 'alerta-14',
    mision: 'm14',
    minutos: 5,
    quien: 'cypher',
    titulo: 'Contraseña y nombre',
    aviso: 'Hay alguien en la puerta y no pienso preguntarle yo. Que lo haga la máquina.',
    practica: 'Preguntar un dato y usar un parámetro',
    enunciado: 'Escribe `puerta.sh`. Recibe un **nombre de sala** como parámetro, pregunta el nombre de la persona y dice, por ejemplo, `Mouse entra en Cocina`.',
    validador: {
      t: 'script',
      ruta: '/home/neo/Traductor/puerta.sh',
      casos: [
        { args: ['Cocina'], stdin: ['Mouse'], salidaEsperada: ['Mouse entra en Cocina'], modo: 'contiene' },
        { args: ['Puente'], stdin: ['Switch'], salidaEsperada: ['Switch entra en Puente'], modo: 'contiene' },
      ],
    },
    solucion: { comandos: ['nano puerta.sh'], ficheros: { '/home/neo/Traductor/puerta.sh': texto('#!/bin/bash', 'read -p "Nombre: " n', 'echo "$n entra en $1"') } },
  },
  {
    id: 'alerta-15',
    mision: 'm15',
    minutos: 5,
    quien: 'tanque',
    titulo: 'Aire para todos',
    aviso: 'Se ha roto el generador. Hay que repartir el aire que queda y no me salen las cuentas.',
    practica: 'Hacer cuentas en un script',
    enunciado: 'Escribe `aire.sh`. Recibe las **horas** de aire que quedan y los **tripulantes**, y dice cuántos minutos tocan a cada uno. Con 6 horas y 8 personas: `45 minutos`.',
    validador: {
      t: 'script',
      ruta: '/home/neo/Enfermeria/aire.sh',
      casos: [
        { args: ['6', '8'], salidaEsperada: ['45 minutos'], modo: 'igual' },
        { args: ['2', '4'], salidaEsperada: ['30 minutos'], modo: 'igual' },
      ],
    },
    solucion: { comandos: ['nano aire.sh'], ficheros: { '/home/neo/Enfermeria/aire.sh': texto('#!/bin/bash', 'echo "$(($1 * 60 / $2)) minutos"') } },
  },
  {
    id: 'alerta-16',
    mision: 'm16',
    minutos: 5,
    quien: 'arquitecto',
    titulo: 'Control de acceso',
    aviso: 'Smith está en la entrada. Alguien debería comprobar quién pasa. Alguien que no sea yo.',
    practica: 'Decidir con if y else',
    enunciado: 'Escribe `acceso.sh`. Recibe un nombre: si es `Smith`, dice `Denegado`; con cualquier otro, dice `Pase`.',
    validador: {
      t: 'script',
      ruta: '/home/neo/Puertas/acceso.sh',
      casos: [
        { args: ['Smith'], salidaEsperada: ['Denegado'], modo: 'igual' },
        { args: ['Sati'], salidaEsperada: ['Pase'], modo: 'igual' },
      ],
    },
    solucion: { comandos: ['nano acceso.sh'], ficheros: { '/home/neo/Puertas/acceso.sh': texto('#!/bin/bash', 'if [ "$1" = "Smith" ]', 'then', '  echo "Denegado"', 'else', '  echo "Pase"', 'fi') } },
  },
  {
    id: 'alerta-17',
    mision: 'm17',
    minutos: 5,
    quien: 'smith',
    titulo: 'Somos legión',
    aviso: 'Uno detrás de otro, señor Anderson. No va a poder cerrar tantas puertas a mano.',
    practica: 'Repetir con un bucle',
    enunciado: 'Escribe `puertas.sh`, que cree **veinte** directorios: `Puerta1`, `Puerta2`… hasta `Puerta20`. Ejecútalo.',
    validador: { t: 'fs', asserts: [{ esCarpeta: '/home/neo/Bucles/Puerta1' }, { esCarpeta: '/home/neo/Bucles/Puerta13' }, { esCarpeta: '/home/neo/Bucles/Puerta20' }, { noExiste: '/home/neo/Bucles/Puerta21' }, { contenido: '/home/neo/Bucles/puertas.sh', regex: r`\b(for|while)\b` }] },
    solucion: { comandos: ['nano puertas.sh', 'bash puertas.sh'], ficheros: { '/home/neo/Bucles/puertas.sh': texto('#!/bin/bash', 'for i in `seq 1 20`', 'do', '  mkdir Puerta$i', 'done') } },
  },
  {
    id: 'alerta-18',
    mision: 'm18',
    minutos: 6,
    quien: 'sati',
    titulo: 'La última puerta',
    aviso: 'No puedo aguantarla más. Dame una función y la cierro yo.',
    practica: 'Escribir una función y llamarla con datos',
    enunciado: 'Escribe `cerrar.sh` con una función `cierra` que diga `Puerta` y el nombre que le den y `cerrada`. Llámala para `Norte`, `Sur` y `Mobil`:\n```\nPuerta Norte cerrada\nPuerta Sur cerrada\nPuerta Mobil cerrada\n```',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Función cierra', t: 'fs', asserts: [{ contenido: '/home/neo/Consola/cerrar.sh', regex: r`(function\s+cierra|cierra\s*\(\))[^}]*\$` }] },
        { nombre: 'Tres puertas cerradas', t: 'script', ruta: '/home/neo/Consola/cerrar.sh', casos: [{ salidaEsperada: ['Puerta Norte cerrada', 'Puerta Sur cerrada', 'Puerta Mobil cerrada'], modo: 'igual' }] },
      ],
    },
    solucion: { comandos: ['nano cerrar.sh'], ficheros: { '/home/neo/Consola/cerrar.sh': texto('#!/bin/bash', 'function cierra {', '  echo "Puerta $1 cerrada"', '}', 'cierra Norte', 'cierra Sur', 'cierra Mobil') } },
  },
];
