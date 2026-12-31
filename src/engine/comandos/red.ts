// La red simulada: dos tarjetas, unos cuantos equipos y los tiempos que tarda cada uno.

import { rutaAbsoluta } from '../rutas';
import { EQUIPO } from '../usuarios';
import type { Carpeta, Vfs } from '../vfs';
import type { Comando, Ctx } from './comun';
import { RED_CAIDA } from './equipo';
import { ayudaComoError } from './sistema';

const IP = '10.0.2.15';
const PUERTA = '10.0.2.2';

interface Destino {
  ip: string;
  /** Nombre que sale en cada respuesta, si lo tiene. */
  inverso?: string;
  ms: number;
  ttl: number;
  /** Equipos por los que pasa antes de llegar. */
  saltos: [string, number][];
  mudo?: boolean;
}

const CASA: Destino = { ip: '127.0.0.1', inverso: 'localhost', ms: 0.03, ttl: 64, saltos: [] };
const CAMINO: [string, number][] = [[`_gateway (${PUERTA})`, 0.4], ['192.0.2.1 (192.0.2.1)', 3.1], ['198.51.100.7 (198.51.100.7)', 7.8]];

/** Lo que contestaría un servidor de nombres. */
const NOMBRES: Record<string, Destino> = {
  'google.com': { ip: '172.217.20.238', inverso: 'muc12s03-in-f14.1e100.net', ms: 10.8, ttl: 119, saltos: [...CAMINO, ['203.0.113.9 (203.0.113.9)', 9.9]] },
  'example.com': { ip: '203.0.113.80', ms: 24.3, ttl: 54, saltos: [...CAMINO, ['203.0.113.33 (203.0.113.33)', 18.2]] },
  'ubuntu.com': { ip: '203.0.113.20', ms: 31.2, ttl: 52, saltos: [...CAMINO, ['203.0.113.5 (203.0.113.5)', 25.4]] },
};

export const redCaida = (vfs: Vfs) => vfs.leerFichero(RED_CAIDA).ok;

/** Dirección de un nombre: primero /etc/hosts, luego el servidor de nombres. */
function buscarDestino(c: Ctx, nombre: string): Destino | 'desconocido' | 'sin-red' {
  const hosts = c.vfs.leerFichero(rutaAbsoluta('/etc/hosts'));
  const fijo = hosts.ok ? hosts.valor.split('\n').map((l) => l.replace(/#.*/, '').trim().split(/\s+/)).find((l) => l.slice(1).includes(nombre)) : undefined;
  const ip = fijo?.[0] ?? (/^\d{1,3}(\.\d{1,3}){3}$/.test(nombre) && nombre.split('.').every((n) => +n < 256) ? nombre : undefined);
  if (ip) {
    if (ip.startsWith('127.')) return { ...CASA, ip, inverso: ip === '127.0.0.1' ? 'localhost' : fijo ? nombre : undefined };
    if (ip === IP) return { ...CASA, ip, inverso: EQUIPO };
    if (redCaida(c.vfs)) return 'sin-red';
    const inverso = fijo ? nombre : undefined;
    if (ip === PUERTA) return { ip, inverso: '_gateway', ms: 0.4, ttl: 255, saltos: [] };
    const conocido = Object.values(NOMBRES).find((d) => d.ip === ip);
    if (conocido) return conocido;
    // Los de casa contestan solo si están apuntados en /etc/hosts.
    if (ip.startsWith('10.0.2.')) return { ip, inverso, ms: 0.6, ttl: 64, saltos: [], mudo: !fijo };
    return { ip, inverso, ms: 22, ttl: 57, saltos: CAMINO, mudo: !fijo };
  }
  const d = Object.hasOwn(NOMBRES, nombre.replace(/^www\./, '')) ? NOMBRES[nombre.replace(/^www\./, '')] : undefined;
  if (redCaida(c.vfs)) return 'sin-red';
  return d ?? 'desconocido';
}

const varia = (ms: number, i: number) => ms * (1 + [0, 0.07, -0.04, 0.11, 0.02, -0.06][i % 6]);
const tres = (ms: number) => (ms >= 100 ? ms.toFixed(0) : ms >= 10 ? ms.toFixed(1) : ms >= 1 ? ms.toFixed(2) : ms.toFixed(3));

export const ping: Comando = async (c) => {
  let cuenta = Infinity;
  let espera = 1000;
  let nombre: string | undefined;
  const cola = [...c.args];
  while (cola.length) {
    const a = cola.shift()!;
    const m = /^-([ciWwst])(.*)$/.exec(a);
    if (m) {
      const v = m[2] || cola.shift();
      if (v === undefined) {
        c.error('FALTA_ARGUMENTO', `ping: la opción requiere un argumento -- '${m[1]}'`);
        await ayudaComoError(c);
        return 2;
      }
      if (!/^\d+(\.\d+)?$/.test(v) || (m[1] === 'c' && +v < 1)) {
        c.error('VALOR_INCORRECTO', /^\d/.test(v) ? `ping: argumento inválido: '${v}': fuera de rango: 1 <= valor <= 9223372036854775807` : `ping: argumento inválido: '${v}'`);
        return 1;
      }
      if (m[1] === 'c') cuenta = Math.floor(+v);
      else if (m[1] === 'i') espera = +v * 1000;
      else if (m[1] !== 'W') {
        c.aula('FUERA_DE_AULA', `La opción -${m[1]} de «ping» existe en Linux, pero no está en este simulador.`);
        return 2;
      }
    } else if (a === '-4') continue;
    else if (a.startsWith('-')) {
      if (/^-[6aAbBCdDfhHILlmMnOpQqRrSTUvV]/.test(a)) c.aula('FUERA_DE_AULA', `La opción ${a} de «ping» existe en Linux, pero no está en este simulador.`);
      else {
        c.error('OPCION_INCORRECTA', `ping: opción incorrecta -- «${a[1]}»`);
        await ayudaComoError(c);
      }
      return 2;
    } else nombre = a;
  }
  if (nombre === undefined) {
    c.error('FALTA_ARGUMENTO', 'ping: usage error: Se debe especificar la dirección de destino');
    return 1;
  }
  const d = buscarDestino(c, nombre);
  if (d === 'desconocido') {
    c.error('NO_EXISTE_EQUIPO', `ping: ${nombre}: Nombre o servicio desconocido`);
    return 2;
  }
  if (d === 'sin-red') {
    c.error('SIN_RED', /^[\d.]+$/.test(nombre) ? 'ping: connect: La red es inaccesible' : `ping: ${nombre}: Fallo temporal en la resolución del nombre`);
    return 2;
  }
  c.escribir(`PING ${nombre} (${d.ip}) 56(84) bytes of data.\n`);
  const ms: number[] = [];
  let enviados = 0;
  let cortado = false;
  // Lo que duraría de verdad: un segundo por paquete.
  for (let i = 1; i <= cuenta; i++) {
    enviados = i;
    if (d.mudo) cortado = !(await c.esperar(espera));
    else {
      const t = varia(d.ms, i);
      ms.push(t);
      c.escribir(`64 bytes from ${d.inverso ? `${d.inverso} (${d.ip})` : d.ip}: icmp_seq=${i} ttl=${d.ttl} time=${tres(t)} ms\n`);
      if (i < cuenta) cortado = !(await c.esperar(espera));
    }
    if (cortado) break;
    // Sin nadie que pulse Ctrl+C (en un script o en las pruebas) no seguiría nunca.
    if (i >= 5000) break;
  }
  if (cortado) c.interrupcion?.atender();
  const perdidos = Math.round(((enviados - ms.length) * 100) / enviados);
  c.escribir(`${cortado ? '^C' : ''}\n--- ${nombre} ping statistics ---\n${enviados} packets transmitted, ${ms.length} received, ${perdidos}% packet loss, time ${enviados === 1 ? 0 : (enviados - 1) * espera + enviados * 7}ms\n`);
  if (ms.length) {
    const media = ms.reduce((a, b) => a + b, 0) / ms.length;
    const desvio = Math.sqrt(ms.reduce((a, b) => a + (b - media) ** 2, 0) / ms.length);
    c.escribir(`rtt min/avg/max/mdev = ${[Math.min(...ms), media, Math.max(...ms), desvio].map((x) => x.toFixed(3)).join('/')} ms\n`);
  } else c.escribir('\n');
  return ms.length ? 0 : 1;
};

export const traceroute: Comando = async (c) => {
  const opcion = c.args.find((a) => a.startsWith('-') && a !== '-n');
  if (opcion) {
    c.aula('FUERA_DE_AULA', `La opción ${opcion} de «traceroute» no está en este simulador.`);
    return 2;
  }
  const nombre = c.args.find((a) => a !== '-n');
  if (nombre === undefined) {
    await ayudaComoError(c);
    return 0;
  }
  const d = buscarDestino(c, nombre);
  if (d === 'desconocido' || d === 'sin-red') {
    if (d === 'sin-red' && /^[\d.]+$/.test(nombre)) c.error('SIN_RED', `traceroute to ${nombre} (${nombre}), 30 hops max, 60 byte packets\nconnect: La red es inaccesible`);
    else c.error(d === 'sin-red' ? 'SIN_RED' : 'NO_EXISTE_EQUIPO', `${nombre}: ${d === 'sin-red' ? 'Fallo temporal en la resolución del nombre' : 'Nombre o servicio desconocido'}\nCannot handle "host" cmdline arg \`${nombre}' on position 1 (argc 1)`);
    return d === 'sin-red' && /^[\d.]+$/.test(nombre) ? 1 : 2;
  }
  c.escribir(`traceroute to ${nombre} (${d.ip}), 30 hops max, 60 byte packets\n`);
  const saltos: [string, number][] = [...d.saltos, [`${d.inverso ?? d.ip} (${d.ip})`, d.ms]];
  for (let i = 0; i < (d.mudo ? 30 : saltos.length); i++) {
    if (!(await c.esperar(d.mudo && i >= d.saltos.length ? 60 : 250))) return 130;
    const [quien, ms] = d.mudo && i >= d.saltos.length ? ['', 0] : saltos[i];
    const solo = c.args.includes('-n') ? (/\((.*)\)/.exec(quien)?.[1] ?? quien) : quien;
    c.escribir(`${String(i + 1).padStart(2)}  ${quien ? `${solo}  ${[1, 2, 3].map((k) => `${varia(ms, i + k).toFixed(3)} ms`).join('  ')}` : '* * *'}\n`);
  }
  return 0;
};

// ------------------------------------------------------------------ tarjetas de red

/** `ip address` */
export const ip: Comando = async (c) => {
  const que = c.args[0];
  if (que === undefined) {
    await ayudaComoError(c);
    return 255;
  }
  if (!/^a(d(d(r(e(ss?)?)?)?)?)?$/.test(que)) {
    if (/^(l|link|r|route|n|neigh|-.*|rule|netns|maddress)$/.test(que)) c.aula('FUERA_DE_AULA', `«ip ${que}» existe en Linux, pero en este simulador solo está «ip address».`);
    else c.error('VALOR_INCORRECTO', `Object "${que}" is unknown, try "ip help".`);
    return 1;
  }
  const resto = c.args.slice(1).filter((x) => !['show', 'list', 'dev'].includes(x));
  if (resto.length && !['lo', 'enp0s3'].includes(resto[0])) {
    if (['add', 'del', 'flush'].includes(resto[0])) c.aula('FUERA_DE_AULA', 'En este simulador «ip address» solo enseña las direcciones.');
    else c.error('NO_EXISTE_EQUIPO', `Device "${resto[0]}" does not exist.`);
    return 1;
  }
  const caida = redCaida(c.vfs);
  if (resto[0] !== 'enp0s3')
    c.escribir(`1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
       valid_lft forever preferred_lft forever
    inet6 ::1/128 scope host noprefixroute 
       valid_lft forever preferred_lft forever
`);
  if (resto[0] === 'lo') return 0;
  c.escribir(
    caida
      ? `2: enp0s3: <BROADCAST,MULTICAST> mtu 1500 qdisc fq_codel state DOWN group default qlen 1000
    link/ether 08:00:27:aa:bb:cc brd ff:ff:ff:ff:ff:ff
`
      : `2: enp0s3: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000
    link/ether 08:00:27:aa:bb:cc brd ff:ff:ff:ff:ff:ff
    inet ${IP}/24 brd 10.0.2.255 scope global dynamic noprefixroute enp0s3
       valid_lft 86206sec preferred_lft 86206sec
    inet6 fe80::a00:27ff:feaa:bbcc/64 scope link noprefixroute 
       valid_lft forever preferred_lft forever
`,
  );
  return 0;
};

const LO = `lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536
        inet 127.0.0.1  netmask 255.0.0.0
        inet6 ::1  prefixlen 128  scopeid 0x10<host>
        loop  txqueuelen 1000  (Bucle local)
        RX packets 78  bytes 9258 (9.2 KB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 78  bytes 9258 (9.2 KB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0

`;
const enp = (caida: boolean) => `enp0s3: flags=${caida ? '4098<BROADCAST,MULTICAST>' : '4163<UP,BROADCAST,RUNNING,MULTICAST>'}  mtu 1500
${caida ? '' : `        inet ${IP}  netmask 255.255.255.0  broadcast 10.0.2.255
        inet6 fe80::a00:27ff:feaa:bbcc  prefixlen 64  scopeid 0x20<link>
`}        ether 08:00:27:aa:bb:cc  txqueuelen 1000  (Ethernet)
        RX packets 260  bytes 166859 (166.8 KB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 272  bytes 32517 (32.5 KB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0

`;

export const ifconfig: Comando = (c) => {
  const [tarjeta, accion, ...mas] = c.args.filter((a) => a !== '-a');
  const caida = redCaida(c.vfs);
  if (tarjeta === undefined) {
    c.escribir((caida && !c.args.includes('-a') ? '' : enp(caida)) + LO);
    return 0;
  }
  if (tarjeta.startsWith('-')) {
    c.aula('FUERA_DE_AULA', `La opción ${tarjeta} de «ifconfig» no está en este simulador.`);
    return 1;
  }
  if (tarjeta !== 'lo' && tarjeta !== 'enp0s3') {
    c.error('NO_EXISTE_EQUIPO', accion ? `${tarjeta}: ERROR al obtener los indicadores de la interfaz: Dispositivo no encontrado` : `${tarjeta}: error al obtener información sobre la interfaz: Dispositivo no encontrado`);
    return accion ? 255 : 1;
  }
  if (accion === undefined) {
    c.escribir(tarjeta === 'lo' ? LO : enp(caida));
    return 0;
  }
  if ((accion !== 'up' && accion !== 'down') || mas.length) {
    c.aula('FUERA_DE_AULA', 'En este simulador «ifconfig» enseña las tarjetas y las enciende o apaga con up y down.');
    return 1;
  }
  if (c.vfs.quien.uid !== 0) {
    c.error('HACE_FALTA_ROOT', 'SIOCSIFFLAGS: Operación no permitida');
    return 255;
  }
  if (tarjeta === 'lo') {
    c.aula('FUERA_DE_AULA', 'Esa tarjeta es la del propio equipo. Prueba con «enp0s3».');
    return 1;
  }
  if (accion === 'down') c.vfs.escribirFichero(RED_CAIDA, '');
  else if (caida) c.vfs.quitar(c.vfs.buscar(rutaAbsoluta('/run')) as Carpeta, 'red-caida');
  return 0;
};

export const netstat: Comando = (c) => {
  const opcion = c.args.find((a) => !/^-[atun]+$/.test(a));
  if (opcion !== undefined) {
    c.aula('FUERA_DE_AULA', `La opción ${opcion} de «netstat» no está en este simulador.`);
    return 1;
  }
  const op = c.args.join('');
  const [a, n] = [op.includes('a'), op.includes('n')];
  const [t, u] = [op.includes('t'), op.includes('u')];
  const caida = redCaida(c.vfs);
  type F = [string, string, string, string, boolean];
  const filas: F[] = [
    ['tcp', n ? '127.0.0.53:53' : '_localdnsstub:domain', '0.0.0.0:*', 'ESCUCHAR', true],
    ['tcp', n ? '0.0.0.0:22' : '0.0.0.0:ssh', '0.0.0.0:*', 'ESCUCHAR', true],
    ...(caida ? [] : ([['tcp', n ? `${IP}:22` : `${EQUIPO}:ssh`, n ? `${PUERTA}:50844` : '_gateway:50844', 'ESTABLECIDO', false]] as F[])),
    ['tcp6', n ? ':::22' : '[::]:ssh', n ? ':::*' : '[::]:*', 'ESCUCHAR', true],
    ['udp', n ? '127.0.0.53:53' : '_localdnsstub:domain', '0.0.0.0:*', '', true],
    ...(caida ? [] : ([['udp', n ? `${IP}:68` : `${EQUIPO}:bootpc`, n ? `${PUERTA}:67` : '_gateway:bootps', 'ESTABLECIDO', false]] as F[])),
  ];
  c.escribir(`Conexiones activas de Internet (servidores ${a ? 'y establecidos' : 'w/o'})\nProto  Recib Enviad Dirección local         Dirección remota       Estado      \n`);
  for (const [proto, local, remota, estado, servidor] of filas) {
    if ((servidor && !a) || ((t || u) && !(proto.startsWith('tcp') ? t : u))) continue;
    c.escribir(`${proto.padEnd(4)}       0      0 ${local.padEnd(23)} ${remota.padEnd(23)} ${estado.padEnd(11)}\n`);
  }
  if (t || u) return 0;
  c.escribir(`Sockets activos de dominio UNIX (servidores ${a ? 'y establecidos' : 'w/o'})\nProto RefCnt Flags       Type       State         I-Node   Ruta\n`);
  if (a) c.escribir('unix  2      [ ACC ]     FLUJO      ESCUCHANDO    5512     /run/systemd/private\n');
  c.escribir('unix  3      [ ]         FLUJO      CONECTADO     12921    /run/user/1001/bus\nunix  3      [ ]         FLUJO      CONECTADO     5506     \n');
  return 0;
};

const FICHAS: Record<string, string[]> = {
  'example.com': ['Registrar: RESERVED-Internet Assigned Numbers Authority', 'Creation Date: 1995-08-14T04:00:00Z', 'Registry Expiry Date: 2027-08-13T04:00:00Z', 'Domain Status: clientDeleteProhibited https://icann.org/epp#clientDeleteProhibited', 'Name Server: ELLIOTT.NS.CLOUDFLARE.COM', 'Name Server: HERA.NS.CLOUDFLARE.COM'],
  'google.com': ['Registrar: MarkMonitor Inc.', 'Creation Date: 1997-09-15T04:00:00Z', 'Name Server: NS1.GOOGLE.COM', 'Name Server: NS2.GOOGLE.COM'],
  'ubuntu.com': ['Creation Date: 1998-08-20T04:00:00Z', 'Name Server: NS1.CANONICAL.COM', 'Name Server: NS2.CANONICAL.COM'],
};

export const whois: Comando = async (c) => {
  const [quien] = c.args;
  if (quien === undefined) {
    await ayudaComoError(c);
    return 1;
  }
  if (quien.startsWith('-')) {
    c.aula('FUERA_DE_AULA', `La opción ${quien} de «whois» no está en este simulador.`);
    return 1;
  }
  if (redCaida(c.vfs)) {
    c.error('SIN_RED', 'getaddrinfo(whois.verisign-grs.com): Fallo temporal en la resolución del nombre');
    return 2;
  }
  const d = quien.toLowerCase();
  if (!/\./.test(d) || /^[\d.]+$/.test(d)) {
    if (/^[\d.]+$/.test(d)) c.aula('FUERA_DE_AULA', 'En este simulador «whois» solo sabe de nombres como example.com.');
    else c.error('NO_EXISTE_EQUIPO', 'No whois server is known for this kind of object.');
    return 1;
  }
  if (!(await c.esperar(300))) return 130;
  if (!Object.hasOwn(FICHAS, d)) {
    c.error('NO_EXISTE_EQUIPO', `No match for domain "${d.toUpperCase()}".`);
    return 1;
  }
  c.escribir(`   Domain Name: ${d.toUpperCase()}\n${FICHAS[d].map((l) => `   ${l}\n`).join('')}   DNSSEC: ${d === 'example.com' ? 'signedDelegation' : 'unsigned'}\n>>> Last update of whois database: ${c.vfs.reloj.ahora().toISOString().slice(0, 19)}Z <<<\n`);
  return 0;
};
