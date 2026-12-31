// Leer, ordenar, buscar y clasificar ficheros.

import { comodin } from '../expansion';
import { bytesDe, comparar, lineasDe } from '../orden';
import { puede } from '../usuarios';
import type { Nodo } from '../vfs';
import { type Comando, MENSAJE, leerEntrada, leerFichero, mirar, opciones, unir } from './comun';
import { more as paginar } from './paginador';

export const cat: Comando = async (c) => {
  const o = opciones(c, { cortas: 'n', largas: { number: 'n' }, otras: 'AbeEstTuv', otrasLargas: ['show-all', 'show-ends', 'show-tabs', 'squeeze-blank', 'number-nonblank'] });
  if (!o) return 1;
  let codigo = 0;
  let n = 0;
  const sacar = (t: string) => c.escribir(o.op.has('n') ? t.replace(/[^\n]*\n|[^\n]+$/g, (l) => `${String(++n).padStart(6)}\t${l}`) : t);
  for (const f of o.resto.length ? o.resto : ['-']) {
    if (f === '-') {
      const t = await leerEntrada(c, sacar);
      if (c.entrada !== null) sacar(t);
      continue;
    }
    const r = leerFichero(c, f);
    if (r.ok) sacar(r.valor);
    else {
      c.error(r.error, `cat: ${f === '' ? "''" : f}: ${MENSAJE[r.error]}`);
      codigo = 1;
    }
  }
  return codigo;
};

export const more: Comando = async (c) => {
  const o = opciones(c, { otras: 'cdeflnpsu' });
  if (!o) return 1;
  if (!o.resto.length) {
    if (c.entrada === null) {
      c.error('FALTA_ARGUMENTO', "more: uso incorrecto\nPruebe 'more --help' para más información.");
      return 1;
    }
    await paginar(c, c.entrada);
    return 0;
  }
  for (const f of o.resto) {
    const n = mirar(c, f);
    if (n.ok && n.valor.tipo === 'carpeta') {
      c.escribir(`\n*** ${f}: directorio ***\n\n`);
      c.error('ES_CARPETA', '');
      continue;
    }
    const r = leerFichero(c, f);
    if (r.ok) await paginar(c, r.valor);
    else c.error(r.error, `more: no se puede abrir ${f}: ${MENSAJE[r.error]}`);
  }
  return 0;
};

export const sort: Comando = async (c) => {
  const o = opciones(c, { cortas: 'rnuf', largas: { reverse: 'r', 'numeric-sort': 'n', unique: 'u', 'ignore-case': 'f' }, otras: 'bcCdghiMRVkomsStTz', otrasLargas: ['key', 'output', 'field-separator', 'check', 'human-numeric-sort', 'random-sort'] });
  if (!o) return 2;
  let texto = '';
  for (const f of o.resto.length ? o.resto : ['-']) {
    const r = f === '-' ? { ok: true as const, valor: await leerEntrada(c) } : leerFichero(c, f);
    if (!r.ok) {
      c.error(r.error, r.error === 'ES_CARPETA' ? `sort: fallo al leer: ${f}: ${MENSAJE.ES_CARPETA}` : `sort: no se puede leer: ${f}: ${MENSAJE[r.error]}`);
      return 2;
    }
    texto += r.valor && !r.valor.endsWith('\n') ? `${r.valor}\n` : r.valor;
  }
  const { op } = o;
  const numero = (s: string) => Number.parseFloat(/^\s*-?\d*(?:,\d+)?/.exec(s)?.[0].replace(',', '.') || '0') || 0;
  const clave = (a: string, b: string) => (op.has('n') ? numero(a) - numero(b) : op.has('f') ? comparar(a.toUpperCase(), b.toUpperCase()) : comparar(a, b));
  const l = lineasDe(texto).sort((a, b) => (clave(a, b) || (op.has('u') ? 0 : comparar(a, b))) * (op.has('r') ? -1 : 1));
  const final = op.has('u') ? l.filter((x, i) => i === 0 || clave(x, l[i - 1]) !== 0) : l;
  c.escribir(final.map((x) => `${x}\n`).join(''));
  return 0;
};

/** Expresión básica de `grep` a la de JavaScript: en `grep`, `+ ? | ( ) { }` son letras normales salvo con `\`. */
function expresion(p: string, flags: string): RegExp {
  let r = '';
  for (let i = 0; i < p.length; i++) {
    const x = p[i];
    if (x === '\\' && i + 1 < p.length) {
      const y = p[++i];
      r += '+?|(){}'.includes(y) ? y : y === '<' || y === '>' ? '\\b' : /[wWsSbB1-9]/.test(y) || /[^A-Za-z0-9\s]/.test(y) ? `\\${y}` : y;
    } else if (x === '[') {
      const m = /^\[\^?\]?(?:\[:\w+:\]|[^\]])*\]/.exec(p.slice(i));
      if (!m) throw new SyntaxError('[');
      const clases: Record<string, string> = { alpha: '\\p{L}', digit: '0-9', alnum: '\\p{L}0-9', upper: '\\p{Lu}', lower: '\\p{Ll}', space: '\\s' };
      const [, no, dentro] = /^\[(\^?)([\s\S]*)\]$/.exec(m[0])!;
      r += `[${no}${dentro.replace(/\[:(\w+):\]|\\|\]|\[/g, (t, k: string) => (k ? (clases[k] ?? '') : `\\${t}`))}]`;
      i += m[0].length - 1;
    } else if (x === '*' && (r === '' || r === '^')) r += '\\*';
    else r += '+?|(){}'.includes(x) || (x === '^' && i > 0) || (x === '$' && i < p.length - 1) || x === '\\' ? `\\${x}` : x;
  }
  return new RegExp(r, `u${flags}`);
}

export const grep: Comando = async (c) => {
  const o = opciones(c, {
    cortas: 'invcrRlw',
    largas: { 'ignore-case': 'i', 'line-number': 'n', 'invert-match': 'v', count: 'c', recursive: 'r', 'files-with-matches': 'l', 'word-regexp': 'w' },
    otras: 'EFGPefmbHhoqsaLxABCUzTZIydD',
    otrasLargas: ['color', 'extended-regexp', 'fixed-strings', 'only-matching', 'quiet', 'include', 'exclude', 'max-count'],
  });
  if (!o) return 2;
  if (!o.resto.length) {
    c.error('FALTA_ARGUMENTO', "Modo de empleo: grep [OPCIÓN]... PATRONES [FICHERO]...\nPruebe 'grep --help' para más información.");
    return 2;
  }
  const { op } = o;
  const [patron, ...ficheros] = o.resto;
  let re: RegExp;
  try {
    re = expresion(op.has('w') ? `\\<${patron}\\>` : patron, op.has('i') ? 'i' : '');
  } catch {
    c.error('VALOR_INCORRECTO', 'grep: La expresión regular es errónea');
    return 2;
  }
  const recursivo = op.has('r') || op.has('R');
  let hay = false;
  let mal = false;
  const prefijo = ficheros.length > 1 || recursivo;
  const probar = (nombre: string | null, texto: string) => {
    let cuenta = 0;
    lineasDe(texto).forEach((l, i) => {
      if (re.test(l) === op.has('v')) return;
      cuenta++;
      if (!op.has('c') && !op.has('l')) c.escribir(`${nombre && prefijo ? `${nombre}:` : ''}${op.has('n') ? `${i + 1}:` : ''}${l}\n`);
    });
    if (op.has('l')) {
      if (cuenta) c.escribir(`${nombre ?? '(entrada estándar)'}\n`);
    } else if (op.has('c')) c.escribir(`${nombre && prefijo ? `${nombre}:` : ''}${cuenta}\n`);
    hay ||= cuenta > 0;
  };
  const recorrer = (ruta: string, n: Nodo) => {
    if (n.tipo === 'carpeta') for (const h of n.hijos.values()) recorrer(ruta ? unir(ruta, h.nombre) : h.nombre, h);
    else if (puede(n, 4)) probar(ruta, n.contenido);
  };
  if (!ficheros.length && !recursivo) probar(null, await leerEntrada(c));
  for (const f of ficheros.length ? ficheros : recursivo ? [''] : []) {
    const n = mirar(c, f || '.');
    if (recursivo && n.ok && n.valor.tipo === 'carpeta') {
      recorrer(f, n.valor);
      continue;
    }
    const r = f === '-' ? { ok: true as const, valor: await leerEntrada(c) } : leerFichero(c, f);
    if (r.ok) probar(f, r.valor);
    else {
      c.error(r.error, `grep: ${f}: ${MENSAJE[r.error]}`);
      mal = true;
    }
  }
  return mal ? 2 : hay ? 0 : 1;
};

const ELF = 'ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0, stripped';

function tipoDe(t: string): string {
  if (t === '') return 'empty';
  if (t.startsWith('\x7fELF')) return ELF;
  if (t.startsWith('\xff\xd8\xff')) return 'JPEG image data, JFIF standard 1.01';
  if (t.startsWith('\x89PNG')) return 'PNG image data';
  if (t.startsWith('%PDF-')) return `PDF document, version ${t.slice(5, 8)}`;
  if (t.startsWith('PK\x03\x04')) return 'Zip archive data, at least v2.0 to extract, compression method=deflate';
  const juego = bytesDe(t) === t.length ? 'ASCII' : 'Unicode text, UTF-8';
  const guion = /^#!\s*(\S+)(?:\s+(\S+))?/.exec(t);
  const que = guion ? (/bash$/.test(guion[2] ?? guion[1]) ? `Bourne-Again shell script, ${juego} text executable` : /sh$/.test(guion[1]) ? `POSIX shell script, ${juego} text executable` : `a ${guion[1]} script, ${juego} text executable`) : `${juego} text`;
  return `${que}${t.includes('\r\n') ? ', with CRLF line terminators' : t.includes('\n') ? '' : ', with no line terminators'}`;
}

export const file: Comando = (c) => {
  const o = opciones(c, { otras: 'bcCdEhikLlNnprsSvzZ0eFfmP', otrasLargas: ['brief', 'mime-type', 'mime'] });
  if (!o) return 1;
  if (!o.resto.length) {
    c.error(
      'FALTA_ARGUMENTO',
      `Usage: file [-bcCdEhikLlNnprsSvzZ0] [--apple] [--extension] [--mime-encoding]
            [--mime-type] [-e <testname>] [-F <separator>]  [-f <namefile>]
            [-m <magicfiles>] [-P <parameter=value>] [--exclude-quiet]
            <file> ...
       file -C [-m <magicfiles>]
       file [--help]`,
    );
    return 1;
  }
  const ancho = Math.max(...o.resto.map((f) => [...f].length)) + 2;
  for (const f of o.resto) {
    const n = mirar(c, f);
    let que: string;
    if (!n.ok) {
      que = `cannot open \`${f}' (${n.error === 'DENEGADO' ? 'Permission denied' : n.error === 'NO_ES_CARPETA' ? 'Not a directory' : 'No such file or directory'})`;
      c.error(n.error, '');
    } else if (n.valor.tipo === 'carpeta') que = n.valor.modo & 0o1000 ? 'sticky, directory' : 'directory';
    else que = !puede(n.valor, 4) ? 'regular file, no read permission' : tipoDe(n.valor.contenido);
    c.escribir(`${`${f}:`.padEnd(ancho)}${que}\n`);
  }
  return 0;
};

export const find: Comando = (c) => {
  const i = c.args.findIndex((a) => a.startsWith('-') || a === '!' || a === '(');
  const rutas = i < 0 ? c.args : c.args.slice(0, i);
  const filtros: ((n: Nodo, nombre: string) => boolean)[] = [];
  for (let k = i < 0 ? c.args.length : i; k < c.args.length; k++) {
    const p = c.args[k];
    if (p === '-name' || p === '-iname' || p === '-type') {
      const v = c.args[++k];
      if (v === undefined) {
        c.error('FALTA_ARGUMENTO', `find: falta un parámetro para «${p}»`);
        return 1;
      }
      if (p === '-type') {
        if (!/^[df]$/.test(v)) {
          c.error('VALOR_INCORRECTO', `find: Argumento desconocido para -type: ${v}`);
          return 1;
        }
        filtros.push((n) => n.tipo === (v === 'd' ? 'carpeta' : 'fichero'));
      } else {
        const re = comodin(v, p === '-iname' ? 'i' : '');
        filtros.push((_n, nombre) => re.test(nombre));
      }
    } else if (p === '-print') continue;
    else if (/^-(size|mtime|mmin|user|group|perm|empty|exec|delete|maxdepth|mindepth|newer|path|regex|o|a|not|ls|print0|and|or|ok|atime|ctime|links|inum|quit|prune)$/.test(p) || p === '!' || p === '(') {
      c.aula('FUERA_DE_AULA', `La opción ${p} de «find» existe en Linux, pero no está en este simulador.`);
      return 1;
    } else if (p.startsWith('-')) {
      c.error('OPCION_INCORRECTA', `find: predicado desconocido \`${p}'`);
      return 1;
    } else {
      const sinComillas = c.args[k - 2] === '-name' || c.args[k - 2] === '-iname';
      c.error(sinComillas ? 'PATRON_SIN_COMILLAS' : 'SINTAXIS', `find: Las rutas-de-acceso deben preceder la expresión: \`${p}'${sinComillas && mirar(c, p).ok ? `\nfind: posible patrón sin entrecomillar después del predicado \`${c.args[k - 2]}'?` : ''}`);
      return 1;
    }
  }
  let codigo = 0;
  const recorrer = (ruta: string, n: Nodo, nombre: string) => {
    if (filtros.every((f) => f(n, nombre))) c.escribir(`${ruta}\n`);
    if (n.tipo !== 'carpeta') return;
    if (!puede(n, 4) || !puede(n, 1)) {
      c.error('DENEGADO', `find: ‘${ruta}’: ${MENSAJE.DENEGADO}`);
      codigo = 1;
      return;
    }
    for (const h of n.hijos.values()) recorrer(unir(ruta, h.nombre), h, h.nombre);
  };
  for (const r of rutas.length ? rutas : ['.']) {
    const n = mirar(c, r);
    if (n.ok) recorrer(r, n.valor, r === '.' ? '.' : (r.replace(/\/+$/, '').split('/').pop() ?? r));
    else {
      c.error(n.error, `find: ‘${r}’: ${MENSAJE[n.error]}`);
      codigo = 1;
    }
  }
  return codigo;
};
