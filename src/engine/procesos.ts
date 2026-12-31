// Los procesos del equipo. Se guardan en /run/procesos, así que son parte del escenario como cualquier
// fichero. Los que se ven con `ps` y no están ahí (bash y el propio `ps`) los añade el shell.

import { rutaAbsoluta } from './rutas';
import type { Vfs } from './vfs';

export interface Proceso {
  pid: number;
  ppid: number;
  usuario: string;
  tty: string;
  /** Estado: S, Ss, R, I… */
  estado: string;
  /** Hora de inicio (ms). */
  inicio: number;
  /** Hora a la que acaba solo (ms); 0 si no acaba. */
  fin: number;
  /** Segundos de CPU gastados. */
  tiempo: number;
  /** % de CPU que enseña `top`. */
  cpu: number;
  /** Memoria, en KiB. */
  memoria: number;
  /** `terco`: solo hace caso a `kill -9`. `renace`: su padre lo vuelve a lanzar. */
  caracter: '' | 'terco' | 'renace';
  orden: string;
}

const FICHERO = rutaAbsoluta('/run/procesos');
const H = 3_600_000;

/** Los de un Ubuntu cualquiera: `pid ppid usuario tty estado cpu(s) memoria orden`. */
const DE_SERIE = `
1 0 root ? Ss 1 13656 /sbin/init splash
2 0 root ? S 0 0 [kthreadd]
3 2 root ? S 0 0 [pool_workqueue_release]
4 2 root ? I< 0 0 [kworker/R-rcu_gp]
16 2 root ? S 0 0 [ksoftirqd/0]
17 2 root ? I 0 0 [rcu_preempt]
312 1 root ? Ss 0 16384 /usr/lib/systemd/systemd-journald
355 1 root ? Ss 0 7936 /usr/lib/systemd/systemd-udevd
601 1 systemd-resolve ? Ss 0 12928 /usr/lib/systemd/systemd-resolved
602 1 systemd-timesync ? Ssl 0 7680 /usr/lib/systemd/systemd-timesyncd
688 1 messagebus ? Ss 0 5120 /usr/bin/dbus-daemon --system
702 1 root ? Ss 0 8704 /usr/lib/systemd/systemd-logind
715 1 syslog ? Ssl 0 6144 /usr/sbin/rsyslogd -n
731 1 root ? Ss 0 2816 /usr/sbin/cron -f
760 1 root ? Ss 0 8192 sshd: /usr/sbin/sshd -D
2210 760 root ? Ss 0 10240 sshd: neo [priv]
2288 2210 neo ? S 0 6912 sshd: neo@pts/0`;

const aFila = (p: Proceso) => [p.pid, p.ppid, p.usuario, p.tty, p.estado, p.inicio, p.fin, p.tiempo, p.cpu, p.memoria, p.caracter || '-', p.orden].join(' ');

function deFila(l: string): Proceso {
  const [pid, ppid, usuario, tty, estado, inicio, fin, tiempo, cpu, memoria, caracter, ...orden] = l.split(' ');
  return { pid: +pid, ppid: +ppid, usuario, tty, estado, inicio: +inicio, fin: +fin, tiempo: +tiempo, cpu: +cpu, memoria: +memoria, caracter: caracter === '-' ? '' : (caracter as Proceso['caracter']), orden: orden.join(' ') };
}

/** Hora a la que arrancó el equipo. */
const arranque = (vfs: Vfs) => vfs.reloj.ahora().getTime() - 4017 * 24 * H;

export function procesosDeSerie(vfs: Vfs): Proceso[] {
  const inicio = arranque(vfs);
  return DE_SERIE.trim().split('\n').map((l) => {
    const [pid, ppid, usuario, tty, estado, tiempo, memoria, ...orden] = l.split(' ');
    return { pid: +pid, ppid: +ppid, usuario, tty, estado, inicio: +pid < 2000 ? inicio : vfs.reloj.ahora().getTime() - H, fin: 0, tiempo: +tiempo, cpu: 0, memoria: +memoria, caracter: '', orden: orden.join(' ') };
  });
}

/**
 * Los que hay ahora. El escenario puede traer un /run/extra con los que añade una misión:
 * `pid ppid usuario tty cpu(%) carácter orden`.
 */
export function procesos(vfs: Vfs): Proceso[] {
  const f = vfs.leerFichero(FICHERO);
  const ahora = vfs.reloj.ahora().getTime();
  if (f.ok) return f.valor.split('\n').filter(Boolean).map(deFila).filter((p) => !p.fin || p.fin > ahora);
  const extra = vfs.leerFichero(rutaAbsoluta('/run/extra'));
  const lista = procesosDeSerie(vfs);
  if (extra.ok)
    for (const l of extra.valor.split('\n').filter(Boolean)) {
      const [pid, ppid, usuario, tty, cpu, caracter, ...orden] = l.split(' ');
      lista.push({ pid: +pid, ppid: +ppid, usuario, tty, estado: +cpu > 1 ? 'R' : 'S', inicio: ahora - 9 * 60_000, fin: 0, tiempo: Math.round(+cpu * 5), cpu: +cpu, memoria: 3456, caracter: caracter === '-' ? '' : (caracter as Proceso['caracter']), orden: orden.join(' ') });
    }
  return lista;
}

export function guardarProcesos(vfs: Vfs, lista: Proceso[]): void {
  vfs.escribirFichero(FICHERO, lista.map((p) => `${aFila(p)}\n`).join(''));
}

/** Quita un proceso. Si es de los que renacen y su padre sigue vivo, vuelve con otro número. */
export function terminar(vfs: Vfs, pid: number, nuevoPid: () => number): void {
  const lista = procesos(vfs);
  const p = lista.find((x) => x.pid === pid);
  const resto = lista.filter((x) => x.pid !== pid).map((x) => (x.ppid === pid ? { ...x, ppid: 1 } : x));
  if (p?.caracter === 'renace' && resto.some((x) => x.pid === p.ppid && x.pid !== 1)) resto.push({ ...p, pid: nuevoPid(), inicio: vfs.reloj.ahora().getTime() });
  guardarProcesos(vfs, resto);
}
