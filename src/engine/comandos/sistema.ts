// Órdenes que informan: texto, fecha, calendario, usuarios y ayuda.

import { FUERA } from '../conocidas';
import { COMANDOS_MOTOR } from '.';
import { USUARIO } from '../usuarios';
import { type Comando, type Ctx, opciones, prueba } from './comun';
import { manual } from './paginador';

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const dos = (n: number) => String(n).padStart(2, '0');

export const echo: Comando = (c) => {
  const args = [...c.args];
  let salto = true;
  let escapes = false;
  while (args.length && /^-[neE]+$/.test(args[0])) {
    const o = args.shift()!;
    if (o.includes('n')) salto = false;
    if (o.includes('e')) escapes = true;
    if (o.includes('E')) escapes = false;
  }
  let t = args.join(' ');
  if (escapes) t = t.replace(/\\([nt\\])/g, (_, x: string) => (x === 'n' ? '\n' : x === 't' ? '\t' : '\\'));
  c.escribir(t + (salto ? '\n' : ''));
  return 0;
};

/** `CET` o `CEST` en España. */
const zona = (d: Date) => new Intl.DateTimeFormat('en-GB', { timeZoneName: 'short' }).formatToParts(d).find((p) => p.type === 'timeZoneName')?.value ?? 'CET';

function formato(d: Date, f: string): string {
  const v: Record<string, () => string> = {
    d: () => dos(d.getDate()),
    e: () => String(d.getDate()).padStart(2),
    m: () => dos(d.getMonth() + 1),
    y: () => dos(d.getFullYear() % 100),
    Y: () => String(d.getFullYear()),
    H: () => dos(d.getHours()),
    M: () => dos(d.getMinutes()),
    S: () => dos(d.getSeconds()),
    A: () => DIAS[d.getDay()],
    a: () => DIAS[d.getDay()].slice(0, 3),
    B: () => MESES[d.getMonth()],
    b: () => MESES[d.getMonth()].slice(0, 3),
    F: () => formato(d, '%Y-%m-%d'),
    T: () => formato(d, '%H:%M:%S'),
    R: () => formato(d, '%H:%M'),
    x: () => formato(d, '%d/%m/%y'),
    X: () => formato(d, '%T'),
    Z: () => zona(d),
    u: () => String(d.getDay() || 7),
    s: () => String(Math.floor(d.getTime() / 1000)),
    n: () => '\n',
    '%': () => '%',
  };
  return f.replace(/%(.)/g, (t, x: string) => v[x]?.() ?? t);
}

export const date: Comando = (c) => {
  const o = opciones(c, { otras: 'dfrRsuI', otrasLargas: ['date', 'set', 'utc', 'universal', 'iso-8601', 'reference', 'file', 'rfc-3339', 'rfc-email'] });
  if (!o) return 1;
  if (o.resto.length > 1) {
    c.error('DEMASIADOS_ARGUMENTOS', `date: operando extra «${o.resto[1]}»\n${prueba(c)}`);
    return 1;
  }
  const [f] = o.resto;
  if (f !== undefined && !f.startsWith('+')) {
    if (/^\d{8}(\d{2}|\d{4})?(\.\d\d)?$/.test(f)) c.aula('FUERA_DE_AULA', 'Con ese número, «date» cambia la fecha del equipo. En este simulador solo la muestra.');
    else c.error('VALOR_INCORRECTO', `date: fecha inválida «${f}»`);
    return 1;
  }
  c.escribir(`${formato(c.vfs.reloj.ahora(), f?.slice(1) ?? '%a %d %b %Y %H:%M:%S %Z')}\n`);
  return 0;
};

const centrar = (t: string, ancho: number) => ' '.repeat(Math.max(0, Math.floor((ancho - t.length) / 2))) + t;

/** Mes en ocho líneas de 22 columnas. Las semanas empiezan en domingo, como en la captura. */
function mes(anio: number, m: number, conAnio: boolean): string[] {
  const nombre = MESES[m][0].toUpperCase() + MESES[m].slice(1);
  const hueco = new Date(anio, m, 1).getDay();
  const dias = new Date(anio, m + 1, 0).getDate();
  const l = [centrar(conAnio ? `${nombre} ${anio}` : nombre, 20), 'do lu ma mi ju vi sá'];
  for (let s = 0; s < 6; s++)
    l.push(
      Array.from({ length: 7 }, (_, i) => {
        const d = s * 7 + i - hueco + 1;
        return d < 1 || d > dias ? '  ' : String(d).padStart(2);
      }).join(' '),
    );
  return l.map((x) => x.padEnd(22));
}

export const cal: Comando = (c) => {
  const o = opciones(c, { otras: '31ABCHMNSbdehjmopswyJ' });
  if (!o) return 64;
  const [a, b] = o.resto;
  if (o.resto.length > 2) {
    c.error('DEMASIADOS_ARGUMENTOS', ayudaCal);
    return 64;
  }
  const hoy = c.vfs.reloj.ahora();
  const anio = b ?? a;
  if (anio !== undefined && (!/^\d+$/.test(anio) || +anio < 1 || +anio > 9999)) {
    c.error('VALOR_INCORRECTO', `cal: not a valid year ${anio}`);
    return 64;
  }
  if (b !== undefined && (!/^\d+$/.test(a) || +a < 1 || +a > 12)) {
    c.error('VALOR_INCORRECTO', `cal: ${a} is neither a month number (1..12) nor a name`);
    return 64;
  }
  if (anio === undefined || b !== undefined) {
    const l = b !== undefined ? mes(+b, +a - 1, true) : mes(hoy.getFullYear(), hoy.getMonth(), true);
    const texto = `${l.join('\n')}\n`;
    // El día de hoy sale con los colores invertidos.
    const dia = String(hoy.getDate()).padStart(2);
    c.escribir(texto, anio === undefined ? texto.replace(new RegExp(`(\\n(?:[ \\d]{2} )*)${dia}(?= )(?=[^\\n]*\\n(?![\\s\\S]*sá))`), `$1\x1b[7m${dia}\x1b[27m`) : texto);
    return 0;
  }
  c.escribir(`${' '.repeat(28)}${anio}\n`);
  for (let t = 0; t < 4; t++) {
    const tres = [0, 1, 2].map((i) => mes(+anio, t * 3 + i, false));
    c.escribir(`${tres[0].map((_, f) => tres.map((m) => m[f]).join('')).join('\n')}\n${t < 3 ? '\n' : ''}`);
  }
  return 0;
};
const ayudaCal = 'Usage: cal [general options] [-jy] [[month] year]';

export const whoami: Comando = (c) => {
  const o = opciones(c, {});
  if (!o) return 1;
  if (o.resto.length) {
    c.error('DEMASIADOS_ARGUMENTOS', `whoami: operando extra «${o.resto[0]}»\n${prueba(c)}`);
    return 1;
  }
  c.escribir(`${c.vfs.quien.usuario}\n`);
  return 0;
};

/** Fichero del escenario con quién está conectado: `usuario terminal fecha hora` por línea. */
export const CONECTADOS = '/run/conectados';

export const who: Comando = (c) => {
  const o = opciones(c, { otras: 'abdHlmpqrstTuw', otrasLargas: ['all', 'boot', 'heading', 'count'] });
  if (!o) return 1;
  const f = c.vfs.leerFichero(c.resolver(CONECTADOS));
  const lineas = f.ok ? f.valor.trim().split('\n') : [`${USUARIO} pts/0 ${formato(c.vfs.reloj.ahora(), '%F %R')}`];
  for (const l of lineas) {
    const [quien, donde, ...cuando] = l.trim().split(/\s+/);
    c.escribir(`${quien.padEnd(8)} ${donde.padEnd(12)} ${cuando.join(' ')}\n`);
  }
  return 0;
};

export const clear: Comando = (c) => {
  c.limpiar();
  return 0;
};

// Los textos de ayuda son grandes: se cargan la primera vez que se piden.
const ayudas = () => import('../textos/ayuda.json').then((m) => m.default);

export const help: Comando = async (c) => {
  const { lista, temas } = await ayudas();
  if (!c.args.length) {
    c.escribir(lista);
    return 0;
  }
  let codigo = 1;
  for (const t of c.args) {
    if (!Object.hasOwn(temas, t)) continue;
    c.escribir((temas as Record<string, string>)[t]);
    codigo = 0;
  }
  const u = c.args[c.args.length - 1];
  if (codigo) c.error('SIN_AYUDA', `bash: help: no hay temas de ayuda que coincidan con \`${u}'.  Pruebe \`help help' o \`man -k ${u}' o \`info ${u}'.`);
  return codigo;
};

/** Saca como error la ayuda de una orden: es lo que hacen muchas si les falta algo. */
export async function ayudaComoError(c: Ctx): Promise<void> {
  const t = (await ayudas()).ayuda as Record<string, string>;
  c.error('FALTA_ARGUMENTO', (t[c.nombre === 'apt' ? 'apt-get' : c.nombre] ?? '').replace(/^\n/, '').replace(/\n$/, ''));
}

/** `orden --help`. `false` si esa orden no tiene ayuda propia. */
export async function ayudaDe(c: Ctx, interna: boolean): Promise<boolean> {
  const t = await ayudas();
  const texto = (interna ? t.temas : t.ayuda) as Record<string, string>;
  if (!Object.hasOwn(texto, c.nombre)) return false;
  c.escribir(texto[c.nombre]);
  return true;
}

export const man: Comando = async (c) => {
  const o = opciones(c, { otras: 'kfPwaKLMSCdDHElrstTuVWX7', otrasLargas: ['apropos', 'whatis', 'pager', 'all'] });
  if (!o) return 1;
  const resto = o.resto.filter((x, i) => !(i === 0 && o.resto.length > 1 && /^\d$/.test(x)));
  if (!resto.length) {
    c.error('FALTA_ARGUMENTO', "¿Qué página de manual quiere?\nPor ejemplo, pruebe 'man man'.");
    return 1;
  }
  const paginas = (await import('../textos/man.json')).default as Record<string, string>;
  let codigo = 0;
  for (const p of resto) {
    if (Object.hasOwn(paginas, p)) await manual(c, `${p}(1)`, paginas[p]);
    else if (Object.hasOwn(COMANDOS_MOTOR, p)) c.aula('SIN_AYUDA', `El manual de «${p}» no está en este simulador. Prueba con «${p} --help».`);
    else if (FUERA.has(p)) c.aula('FUERA_DE_AULA', `El manual de «${p}» existe en Linux, pero no está en este simulador.`);
    else {
      c.error('SIN_AYUDA', `Ninguna entrada del manual para ${p}`);
      codigo = 16;
    }
  }
  return codigo;
};
