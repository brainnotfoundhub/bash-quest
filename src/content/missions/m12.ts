import { conGente, texto } from './sistema';
import { type MissionDef, r } from './types';

const R = '/home/neo/Antena';

// Misión 12 · Operador de red
export const m12: MissionDef = {
  id: 'm12',
  numero: 12,
  titulo: 'Operador de red',
  introduccion: 'La señal de las 09:09 viene de alguna parte. Averigua cuál es tu dirección, quién contesta y por dónde pasa cada paquete, hasta llegar al otro extremo del cable.',
  comandosNuevos: ['ip address', 'ifconfig', 'ping', 'ping -c', 'traceroute', 'netstat -a', 'whois', 'up y down'],
  cwdInicial: R,
  baseFs: conGente(
    { Antena: { 'vecinos.txt': texto('10.0.2.20', '10.0.2.21', '10.0.2.22') } },
    {},
    {},
    { etc: { hosts: { contenido: texto('127.0.0.1 localhost', '127.0.1.1 nave', '127.0.0.1 mobil', '10.0.2.20 zion', '10.0.2.22 logos'), dueno: 'root' } } },
  ),
  tutorial: [
    {
      id: 'm12-t1',
      titulo: 'ip address',
      texto: 'Cada equipo de una red tiene una **dirección IP**. Mira la tuya con `ip address`.',
      explicacion:
        'Salen dos tarjetas:\n- `lo`: el **bucle local**. Es el equipo hablando consigo mismo, y siempre es `127.0.0.1`.\n- `enp0s3`: la tarjeta de verdad. Tu IP va detrás de `inet`: **10.0.2.15**.\n\nEn Windows, esto es `ipconfig`.',
      comandoSugerido: 'ip address',
      validador: { t: 'ran', patron: r`^ip\s+a(ddr(ess)?)?(\s+show)?$`, salida: r`inet 10\.0\.2\.15` },
    },
    {
      id: 'm12-t2',
      titulo: 'ifconfig',
      texto: 'Hay otra orden, más antigua, que dice lo mismo de otra manera: `ifconfig`.',
      explicacion:
        'Los datos son iguales, quizá más fáciles de leer. Se parece mucho a `ipconfig`, pero ojo: aquí es con **f**.\n\nEn un Ubuntu recién instalado no viene: está en el paquete `net-tools`. Si no lo encuentras, usa `ip address`.',
      comandoSugerido: 'ifconfig',
      validador: { t: 'ran', patron: r`^ifconfig(\s+(-a|enp0s3))?$`, salida: r`inet 10\.0\.2\.15` },
    },
    {
      id: 'm12-t3',
      titulo: 'ping',
      texto: '`ping` manda un paquete y espera respuesta. Escribe `ping google.com`, deja que conteste unas cuantas veces y páralo con **Ctrl+C**.',
      explicacion:
        'Cada línea es una respuesta: **time** es lo que ha tardado en ir y volver. Al pararlo da un resumen: con un `0% packet loss` no se ha perdido nada.\n\nEl `ping` de Windows se para a los cuatro. El de Linux sigue **hasta que tú lo digas**.',
      comandoSugerido: 'ping google.com',
      solucion: { comandos: ['ping google.com'], respuestas: ['^C'] },
      validador: { t: 'ran', patron: r`^ping\s+\S*google\.com$`, salida: r`icmp_seq=1[\s\S]*packets transmitted` },
    },
    {
      id: 'm12-t4',
      titulo: 'ping -c',
      texto: 'Con `-c` le dices **cuántas** veces. Pregunta tres veces a la nave vecina: `ping -c 3 zion`.',
      explicacion: 'Tres paquetes, resumen y vuelves al prompt. Fíjate en la IP: `zion` es un nombre, y el equipo ha tenido que averiguar su número antes de llamar.\n\nZion contesta en menos de un milisegundo. Google tardaba más de diez: está bastante más lejos.',
      comandoSugerido: 'ping -c 3 zion',
      validador: { t: 'ran', patron: r`^ping\s+(-c\s*3\s+zion|zion\s+-c\s*3)$`, salida: r`3 packets transmitted, 3 received` },
    },
    {
      id: 'm12-t5',
      titulo: 'traceroute',
      texto: 'Un paquete no va directo: pasa de un equipo a otro. `traceroute` enseña cada salto. Escribe `traceroute google.com`.',
      explicacion:
        'Una línea por salto. El primero, `_gateway`, es la **puerta de enlace**: la salida de tu red. En casa es el rúter.\n\nLos tres tiempos son tres intentos. Si algo falla por el camino, se ve en qué salto se corta. En Windows es `tracert`.',
      comandoSugerido: 'traceroute google.com',
      validador: { t: 'ran', patron: r`^traceroute\s+\S*google\.com$`, salida: r`_gateway` },
    },
    {
      id: 'm12-t6',
      titulo: 'netstat -a',
      texto: 'Ahora, las puertas: `netstat -a` enseña las conexiones de tu equipo y qué **puertos** están abiertos.',
      explicacion:
        '- `ESCUCHAR`: una puerta abierta, esperando a que alguien llame.\n- `ESTABLECIDO`: ahora mismo hay alguien al otro lado.\n\nDetrás de los dos puntos va el puerto o su nombre: `nave:ssh` es la puerta por la que se entra a trabajar a distancia.',
      comandoSugerido: 'netstat -a',
      validador: { t: 'ran', patron: r`^(sudo\s+)?netstat\s+-\w*a\w*(\s*\|.*)?$`, salida: 'ESCUCHAR' },
    },
    {
      id: 'm12-t7',
      titulo: 'whois',
      texto: 'Los nombres de internet tienen dueño, y es público. Pregunta por uno: `whois google.com`.',
      explicacion: 'Dice quién lo registró, cuándo (`Creation Date`) y con qué empresa. Sirve para saber si una página lleva veinte años en marcha o la montaron **ayer**, que es una pista muy buena para detectar un engaño.',
      comandoSugerido: 'whois google.com',
      validador: { t: 'ran', patron: r`^whois\s+google\.com$`, salida: 'Creation Date' },
    },
    {
      id: 'm12-t8',
      titulo: 'Desenchufar y enchufar',
      texto: 'Apaga la tarjeta con `sudo ifconfig enp0s3 down`, comprueba que no hay red con `ping -c 1 google.com` y enciéndela: `sudo ifconfig enp0s3 up`.',
      explicacion:
        '`down` la apaga y `up` la enciende, como tirar del cable sin levantarse. Muchos fallos raros de red se arreglan así.\n\nEn otros equipos la tarjeta se llama de otra forma, como `eth0`. Mira siempre antes su nombre. Listo para los retos.',
      comandoSugerido: 'sudo ifconfig enp0s3 down',
      solucion: { comandos: ['sudo ifconfig enp0s3 down', 'ping -c 1 google.com', 'sudo ifconfig enp0s3 up'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Tarjeta apagada', t: 'ran', patron: r`^sudo\s+ifconfig\s+enp0s3\s+down$` },
          { nombre: 'Sin red, comprobado', t: 'ran', patron: r`^ping\s`, salida: r`Fallo temporal|inaccesible|unreachable` },
          { nombre: 'Tarjeta encendida', t: 'ran', patron: r`^sudo\s+ifconfig\s+enp0s3\s+up$` },
        ],
      },
    },
  ],
  retos: [
    {
      id: 'm12-r1',
      titulo: 'Mi dirección',
      enunciado: 'Tanque necesita tus direcciones, sin adornos. Guarda en `ip.txt` **solo** las líneas de `ip address` que contienen las direcciones de cuatro números: la de `lo` y la de `enp0s3`.',
      validador: { t: 'fs', asserts: [{ contenido: `${R}/ip.txt`, regex: r`^ *inet 127\.0\.0\.1[^\n]*\n *inet 10\.0\.2\.15[^\n]*\n$` }] },
      pista1: 'Esas líneas empiezan por `inet`. Las otras, las largas, por `inet6`. Con un espacio detrás y unas comillas se distinguen.',
      pista2: 'Escribe `ip address | grep "inet " > ip.txt`.',
      solucion: { comandos: ['ip address | grep "inet " > ip.txt'] },
    },
    {
      id: 'm12-r2',
      titulo: 'Uno no contesta',
      enunciado: 'En `vecinos.txt` hay tres direcciones. Una de las naves **no contesta**. Averigua cuál y guarda su IP en `perdida.txt`.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Nave perdida', t: 'fs', asserts: [{ contenido: `${R}/perdida.txt`, regex: r`^\s*10\.0\.2\.21\s*$` }] },
          { nombre: 'Llamada sin respuesta', t: 'ran', patron: r`^ping\s`, salida: r`100% packet loss` },
        ],
      },
      pista1: 'Pregunta a cada una un par de veces y mira el resumen: la que no está pierde el 100 % de los paquetes.',
      pista2: 'Escribe `ping -c 2 10.0.2.20`, `ping -c 2 10.0.2.21`, `ping -c 2 10.0.2.22` y `echo 10.0.2.21 > perdida.txt`.',
      solucion: { comandos: ['ping -c 2 10.0.2.20', 'ping -c 2 10.0.2.21', 'ping -c 2 10.0.2.22', 'echo 10.0.2.21 > perdida.txt'] },
    },
    {
      id: 'm12-r3',
      titulo: 'No hay internet',
      enunciado: 'Mouse jura que no ha tocado nada. No hay red. Averigua por qué, **arréglalo** y demuéstralo con una respuesta de `google.com`.',
      setup: { run: { 'red-caida': '' } },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Red en marcha', t: 'fs', asserts: [{ noExiste: '/run/red-caida' }] },
          { nombre: 'Google contesta', t: 'ran', patron: r`^ping\s`, salida: r`bytes from[^\n]*172\.217\.20\.238` },
        ],
      },
      pista1: 'Mira las tarjetas con `ip address`: una dice DOWN. Alguien la ha apagado.',
      pista2: 'Escribe `sudo ifconfig enp0s3 up` y `ping -c 1 google.com`.',
      solucion: { comandos: ['ip address', 'sudo ifconfig enp0s3 up', 'ping -c 1 google.com'] },
    },
    {
      id: 'm12-r4',
      titulo: 'Contar saltos',
      enunciado: 'Guarda en `camino.txt` el camino hasta `ubuntu.com` y, en `saltos.txt`, **cuántos** saltos hay. Solo el número.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Camino guardado', t: 'fs', asserts: [{ contenido: `${R}/camino.txt`, regex: r`^traceroute to ubuntu\.com[\s\S]*203\.0\.113\.20` }] },
          { nombre: 'Saltos contados', t: 'fs', asserts: [{ contenido: `${R}/saltos.txt`, regex: r`^\s*5\s*$` }] },
        ],
      },
      pista1: 'La salida ya viene numerada. La primera línea es el título: no es un salto.',
      pista2: 'Escribe `traceroute ubuntu.com > camino.txt`, `cat camino.txt` y `echo 5 > saltos.txt`.',
      solucion: { comandos: ['traceroute ubuntu.com > camino.txt', 'cat camino.txt', 'echo 5 > saltos.txt'] },
    },
    {
      id: 'm12-r5',
      titulo: 'Fecha de nacimiento',
      enunciado: 'Con **una sola línea**, guarda en `dominio.txt` cuándo se creó `google.com`. Únicamente esa línea de toda la ficha.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Fecha guardada', t: 'fs', asserts: [{ contenido: `${R}/dominio.txt`, regex: r`^ *Creation Date: 1997-09-15[^\n]*\n$` }] },
          { nombre: 'En una sola línea', t: 'ran', patron: r`^whois\s[^;]*\|[^;]*>\s*\S*dominio\.txt$` },
        ],
      },
      pista1: 'La orden que da la ficha, una tubería, un filtro y una flecha. Busca la palabra `Creation`.',
      pista2: 'Escribe `whois google.com | grep Creation > dominio.txt`.',
      solucion: { comandos: ['whois google.com | grep Creation > dominio.txt'] },
    },
    {
      id: 'm12-r6',
      titulo: 'Jefe: seguir el cable',
      jefe: true,
      explorar: true,
      enunciado:
        'La señal de las 09:09 llega con un nombre: `mobil`. Síguela hasta el final.\n1. Pregúntale **exactamente cuatro** veces si está ahí.\n2. Guarda en `camino.txt` los saltos que hay hasta él.\n3. Escribe su dirección IP en `origen.txt`.\n4. Los nombres de confianza están apuntados en `/etc/hosts`. Guarda en `culpable.txt` la línea que habla de él.\n5. Compara esa IP con la de tus tarjetas y piensa **dónde** está. Eso no hace falta escribirlo.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Cuatro llamadas', t: 'ran', patron: r`^ping\s+.*mobil`, salida: r`4 packets transmitted, 4 received` },
          { nombre: 'Camino guardado', t: 'fs', asserts: [{ contenido: `${R}/camino.txt`, regex: r`^traceroute to mobil` }] },
          { nombre: 'Origen de la señal', t: 'fs', asserts: [{ contenido: `${R}/origen.txt`, regex: r`^\s*127\.0\.0\.1\s*$` }] },
          { nombre: 'Línea de /etc/hosts', t: 'fs', asserts: [{ contenido: `${R}/culpable.txt`, regex: r`^127\.0\.0\.1 mobil\n$` }] },
        ],
      },
      pista1: 'Para el camino y la línea del fichero, guarda la salida con una flecha. La IP sale entre paréntesis en la primera línea de `ping`.',
      pista2: 'Escribe `ping -c 4 mobil`, `traceroute mobil > camino.txt`, `echo 127.0.0.1 > origen.txt` y `grep mobil /etc/hosts > culpable.txt`.',
      solucion: { comandos: ['ping -c 4 mobil', 'traceroute mobil > camino.txt', 'echo 127.0.0.1 > origen.txt', 'grep mobil /etc/hosts > culpable.txt', 'ip address'] },
    },
  ],
};
