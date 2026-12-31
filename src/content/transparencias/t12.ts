import { type Transparencias, consola, dos, nota, pregunta, rotulo, tarjetas } from './tipos';

export const t12: Transparencias = {
  mision: 12,
  objetivo: 'Hoy aprendéis a averiguar por qué no hay red y por dónde viaja lo que enviáis.',
  notasPortada: 'Pregunta para empezar: «no va internet». ¿Qué es lo primero que miráis? ¿Y lo segundo?',
  diapos: [
    {
      titulo: '¿Quién soy?',
      cuerpo: [
        consola('neo@nave:~/Antena$ ip address | grep "inet "', '    inet 127.0.0.1/8 …lo', '    inet 10.0.2.15/24 …enp0s3'),
        tarjetas(['lo', 'Bucle local', 'El equipo consigo mismo: 127.0.0.1'], ['enp0s3', 'La tarjeta de red', 'La dirección de verdad']),
      ],
      notas: 'En Windows es `ipconfig`. Aquí, `ip address` o `ifconfig`, con **f**.\n\nChiste obligatorio: «No hay ningún sitio como 127.0.0.1».',
    },
    {
      titulo: '¿Hay alguien ahí?',
      cuerpo: [
        consola('neo@nave:~/Antena$ ping -c 2 zion', 'PING zion (10.0.2.20) 56(84) bytes of data.', '64 bytes from zion (10.0.2.20): icmp_seq=1 …', '64 bytes from zion (10.0.2.20): icmp_seq=2 …', '…', '2 packets transmitted, 2 received, 0% packet loss…'),
        nota('Sin `-c` no para nunca: **Ctrl+C**.'),
      ],
      notas: 'Se llama así por el sonar de los submarinos.\n\nSi contesta `127.0.0.1` pero no la puerta de enlace, el problema está en tu cable o en tu tarjeta. Si contesta la puerta y no Google, está fuera de casa.',
    },
    {
      titulo: 'Salto a salto',
      cuerpo: [
        consola('neo@nave:~/Antena$ traceroute google.com', 'traceroute to google.com …', ' 1  _gateway (10.0.2.2) …', ' 2 …', ' 3 …', ' 4 …', ' 5 …'),
        pregunta('¿Qué es `_gateway`?', 'La puerta de enlace: la salida de vuestra red. En casa, el rúter.'),
      ],
      notas: 'En Windows es `tracert`. Si aparecen asteriscos, ese equipo no contesta, pero suele dejar pasar.',
    },
    {
      titulo: 'Puertas y dueños',
      cuerpo: [
        dos(
          rotulo('netstat -a', tarjetas(['ESCUCHAR', 'Puerta abierta', 'Espera a que llamen'], ['ESTABLECIDO', 'Hay alguien dentro'])),
          rotulo('whois', consola('$ whois google.com', '…', '   Creation Date: 1997-09-15T04:00:00Z', '…')),
        ),
      ],
      notas: 'Buen ejercicio: ¿os fiaríais de un banco cuya página se registró la semana pasada?',
    },
    {
      titulo: 'Apagar y encender la tarjeta',
      cuerpo: [
        consola('neo@nave:~/Antena$ sudo ifconfig enp0s3 down', 'neo@nave:~/Antena$ ping -c 1 google.com', 'ping: google.com: Fallo temporal en la resolución del nombre', 'neo@nave:~/Antena$ sudo ifconfig enp0s3 up'),
      ],
      notas: 'El documento usa `eth0`, el nombre antiguo. En Ubuntu 24.04 suele ser `enp0s3` o parecido: hay que mirarlo antes con `ip address`.\n\nNunca lo hagáis en un equipo al que estéis conectados a distancia.',
    },
  ],
  ordenes: {
    'ip address': 'Tus direcciones IP',
    ifconfig: 'Lo mismo, a la antigua',
    ping: 'Pregunta si hay alguien',
    'ping -c': 'Las veces que digas',
    traceroute: 'Los saltos del camino',
    'netstat -a': 'Conexiones y puertos',
    whois: 'La ficha de un dominio',
    'up y down': 'Enciende y apaga la tarjeta',
  },
  repaso: [
    ['Queréis saber vuestra IP', 'ip address'],
    ['Queréis preguntar cuatro veces a google.com', 'ping -c 4 google.com'],
    ['Queréis saber dónde se corta la conexión', 'traceroute google.com'],
    ['Queréis ver qué puertos tenéis abiertos', 'netstat -a'],
    ['Queréis apagar la tarjeta enp0s3', 'sudo ifconfig enp0s3 down'],
  ],
};
