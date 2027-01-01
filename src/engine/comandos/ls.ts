import { bytesDe, comparar } from '../orden';
import { textoPermisos } from '../usuarios';
import type { Carpeta, Nodo } from '../vfs';
import { type Ctx, MENSAJE, mirar, opciones, unir } from './comun';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const AZUL = '\x1b[1;34m';
const VIVO = '\x1b[1;32m';
const NORMAL = '\x1b[0m';

interface Entrada {
  nombre: string;
  nodo: Nodo;
}

/** Nombre como lo enseña `ls` en pantalla: entre comillas si lleva espacios u otros signos especiales. */
const citar = (n: string): string => (/[\s'"$&*()|;<>?[\]\\`!~#=]/.test(n) || n === '' ? (n.includes("'") ? `"${n}"` : `'${n}'`) : n);

function fecha(d: Date, ahora: Date): string {
  const dia = `${MESES[d.getMonth()]} ${String(d.getDate()).padStart(2)}`;
  const meses = (ahora.getTime() - d.getTime()) / (30.44 * 86_400_000);
  return meses > 6 || meses < 0 ? `${dia}  ${d.getFullYear()}` : `${dia} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const tamano = (n: Nodo): number => (n.tipo === 'carpeta' ? 4096 : bytesDe(n.contenido));

/** Reparte los nombres en columnas, de arriba abajo, como `ls` en un terminal. */
export function enColumnas(nombres: string[], ancho: number): number[][] {
  const largos = nombres.map((n) => [...n].length);
  for (let columnas = Math.min(nombres.length, Math.max(1, Math.floor(ancho / 3))); columnas > 1; columnas--) {
    const filas = Math.ceil(nombres.length / columnas);
    const anchos = Array.from({ length: columnas }, (_, c) => Math.max(3, ...largos.slice(c * filas, (c + 1) * filas).map((l, i) => l + ((c + 1) * filas < nombres.length || i < 0 ? 2 : 0))));
    if (Math.ceil(nombres.length / filas) === columnas && anchos.reduce((a, b) => a + b, 0) < ancho)
      return Array.from({ length: filas }, (_, f) => anchos.flatMap((_a, c) => (c * filas + f < nombres.length ? [c * filas + f] : [])));
  }
  return nombres.map((_, i) => [i]);
}

export function listar(c: Ctx): number {
  const o = opciones(c, {
    cortas: 'alRdrtS1h',
    largas: { all: 'a', recursive: 'R', directory: 'd', reverse: 'r', 'human-readable': 'h' },
    otras: 'ABCDFGHILNPQTUXZbcfgikmnopqsuvwx',
    otrasLargas: ['color', 'almost-all', 'sort', 'time', 'size', 'inode', 'classify', 'group-directories-first', 'full-time', 'format'],
    codigo: 2,
  });
  if (!o) return 2;
  const { op } = o;
  const rutas = o.resto.length ? o.resto : ['.'];
  const ahora = c.vfs.reloj.ahora();
  let codigo = 0;

  const ordenar = (l: Entrada[]) => {
    l.sort((a, b) =>
      op.has('S') ? tamano(b.nodo) - tamano(a.nodo) || comparar(a.nombre, b.nombre) : op.has('t') ? b.nodo.mtime.getTime() - a.nodo.mtime.getTime() || comparar(a.nombre, b.nombre) : comparar(a.nombre, b.nombre),
    );
    return op.has('r') ? l.reverse() : l;
  };
  const enTexto = (n: string) => (c.aPantalla ? (c.nombre === 'dir' ? n.replace(/ /g, '\\ ') : citar(n)) : n);
  const color = (e: Entrada, texto: string) => {
    if (!c.aPantalla || c.nombre === 'dir') return texto;
    return e.nodo.tipo === 'carpeta' ? AZUL + texto + NORMAL : e.nodo.modo & 0o111 ? VIVO + texto + NORMAL : texto;
  };
  const mostrar = (l: Entrada[]) => {
    if (!l.length) return;
    const nombres = l.map((e) => enTexto(e.nombre));
    // Si alguno lleva comillas, los demás se separan un espacio para que queden alineados.
    const hueco = c.aPantalla && nombres.some((n) => /^['"]/.test(n)) ? nombres.map((n) => (/^['"]/.test(n) ? '' : ' ')) : nombres.map(() => '');
    if (op.has('l')) {
      const humano = (n: number) => (op.has('h') && n >= 1024 ? `${(Math.ceil((n / 1024) * 10) / 10).toFixed(n / 1024 < 10 ? 1 : 0).replace('.', ',')}K` : String(n));
      const filas = l.map(({ nodo: n }) => [
        n.tipo === 'carpeta' ? String(2 + [...n.hijos.values()].filter((h) => h.tipo === 'carpeta').length) : '1',
        n.dueno,
        n.grupo,
        humano(tamano(n)),
      ]);
      const w = [0, 1, 2, 3].map((i) => Math.max(...filas.map((f) => f[i].length)));
      l.forEach((e, i) => {
        const f = filas[i];
        const cabeza = `${textoPermisos(e.nodo.tipo === 'carpeta', e.nodo.modo)} ${f[0].padStart(w[0])} ${f[1].padEnd(w[1])} ${f[2].padEnd(w[2])} ${f[3].padStart(w[3])} ${fecha(e.nodo.mtime, ahora)} ${hueco[i]}`;
        c.escribir(`${cabeza}${nombres[i]}\n`, `${cabeza}${color(e, nombres[i])}\n`);
      });
      return;
    }
    const textos = nombres.map((n, i) => hueco[i] + n);
    if (!c.aPantalla || op.has('1')) {
      l.forEach((e, i) => c.escribir(`${textos[i]}\n`, `${hueco[i]}${color(e, nombres[i])}\n`));
      return;
    }
    const filas = enColumnas(textos, c.ancho);
    const anchos = (filas[0] ?? []).map((_, k) => Math.max(...filas.map((f) => (f[k] === undefined ? 0 : [...textos[f[k]]].length))) + 2);
    for (const f of filas) {
      let plano = '';
      let vivo = '';
      f.forEach((i, k) => {
        const relleno = k < f.length - 1 ? ' '.repeat(anchos[k] - [...textos[i]].length) : '';
        plano += textos[i] + relleno;
        vivo += hueco[i] + color(l[i], nombres[i]) + relleno;
      });
      c.escribir(`${plano}\n`, `${vivo}\n`);
    }
  };

  const ficheros: Entrada[] = [];
  const carpetas: (Entrada & { nodo: Carpeta })[] = [];
  for (const r of rutas) {
    const n = mirar(c, r);
    if (!n.ok) {
      // La carpeta en la que está el alumno puede haberse borrado: `ls` no dice nada.
      if (r === '.' && !o.resto.length) continue;
      c.error(n.error, `${c.nombre}: no se puede acceder a '${r}': ${MENSAJE[n.error]}`);
      codigo = 2;
    } else if (n.valor.tipo === 'carpeta' && !op.has('d')) carpetas.push({ nombre: r, nodo: n.valor });
    else ficheros.push({ nombre: r, nodo: n.valor });
  }
  mostrar(ordenar(ficheros));
  const conTitulo = rutas.length > 1 || op.has('R');
  let primera = ficheros.length === 0;
  const abrir = (ruta: string, nodo: Carpeta) => {
    if (!c.vfs.puede(nodo, 4)) {
      c.error('DENEGADO', `${c.nombre}: no se puede abrir el directorio '${ruta}': ${MENSAJE.DENEGADO}`);
      codigo = 2;
      return;
    }
    if (!primera) c.escribir('\n');
    primera = false;
    if (conTitulo) c.escribir(`${enTexto(ruta)}:\n`);
    const hijos = ordenar([...nodo.hijos.values()].filter((h) => op.has('a') || !h.nombre.startsWith('.')).map((h) => ({ nombre: h.nombre, nodo: h })));
    // Con `r` pero sin `x` se ven los nombres y nada más.
    if (!c.vfs.puede(nodo, 1)) {
      for (const h of hijos) c.error('DENEGADO', `${c.nombre}: no se puede acceder a '${unir(ruta, h.nombre)}': ${MENSAJE.DENEGADO}`);
      if (hijos.length) codigo = codigo || 1;
      if (op.has('l')) c.escribir('total 0\n');
      const n = hijos.map((h) => enTexto(h.nombre));
      c.escribir(op.has('l') ? n.map((x) => `-????????? ? ? ? ?            ? ${x}\n`).join('') : n.length ? `${n.join(c.aPantalla ? '  ' : '\n')}\n` : '');
      return;
    }
    const padre = c.vfs.buscar(c.resolver(unir(ruta, '..'))) ?? nodo;
    const puntos = op.has('a') ? [{ nombre: '.', nodo: nodo as Nodo }, { nombre: '..', nodo: padre }] : [];
    const todos = op.has('r') ? [...hijos, ...puntos.reverse()] : [...puntos, ...hijos];
    if (op.has('l')) c.escribir(`total ${todos.reduce((s, e) => s + Math.ceil(tamano(e.nodo) / 4096) * 4, 0)}\n`);
    mostrar(todos);
    if (op.has('R')) for (const h of hijos) if (h.nodo.tipo === 'carpeta') abrir(unir(ruta, h.nombre), h.nodo);
  };
  for (const k of ordenar(carpetas)) abrir(k.nombre, k.nodo as Carpeta);
  return codigo;
}
