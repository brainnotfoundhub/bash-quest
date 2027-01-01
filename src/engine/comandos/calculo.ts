// expr y seq.

import { type Comando, prueba } from './comun';

class ErrorExpr extends Error {}
const ENTERO = /^-?\d+$/;

export const expr: Comando = (c) => {
  const a = c.args[0] === '--' ? c.args.slice(1) : c.args;
  if (!a.length) {
    c.error('FALTA_ARGUMENTO', `expr: falta un operando\n${prueba(c)}`);
    return 2;
  }
  let i = 0;
  const falta = () => new ErrorExpr(`syntax error: missing argument after «${a[i - 1]}»`);
  const num = (x: string) => {
    if (!ENTERO.test(x)) throw new ErrorExpr('argumento no entero');
    return BigInt(x);
  };
  const vacio = (x: string) => x === '' || /^-?0+$/.test(x);
  /** El operador `:` y las órdenes de texto que admite `expr`. */
  const suelto = (): string => {
    if (i >= a.length) throw falta();
    const x = a[i++];
    if (x === '(') {
      const v = nivel(0);
      if (a[i] !== ')') throw new ErrorExpr(i >= a.length ? `syntax error: expecting ')' after «${a[i - 1]}»` : `syntax error: expecting ')' instead of «${a[i]}»`);
      i++;
      return v;
    }
    if (x === ')') throw new ErrorExpr("syntax error: unexpected ')'");
    if (x === 'length') return String(suelto().length);
    if (x === 'substr') {
      const [t, d, n] = [suelto(), suelto(), suelto()];
      return ENTERO.test(d) && ENTERO.test(n) && +d > 0 && +n > 0 ? t.substr(+d - 1, +n) : '';
    }
    return x;
  };
  const NIVELES = [['|'], ['&'], ['<', '<=', '=', '==', '!=', '>=', '>'], ['+', '-'], ['*', '/', '%']];
  const nivel = (n: number): string => {
    if (n === NIVELES.length) return suelto();
    let v = nivel(n + 1);
    while (NIVELES[n].includes(a[i])) {
      const op = a[i++];
      const w = nivel(n + 1);
      if (op === '|') v = !vacio(v) ? v : vacio(w) ? '0' : w;
      else if (op === '&') v = vacio(v) || vacio(w) ? '0' : v;
      else if (n === 2) {
        const [x, y] = ENTERO.test(v) && ENTERO.test(w) ? [BigInt(v), BigInt(w)] : [v.localeCompare(w, 'es'), 0];
        const s = { '<': x < y, '<=': x <= y, '=': x === y, '==': x === y, '!=': x !== y, '>=': x >= y, '>': x > y }[op];
        v = s ? '1' : '0';
      } else {
        const [x, y] = [num(v), num(w)];
        if ((op === '/' || op === '%') && y === 0n) throw new ErrorExpr('división por cero');
        v = String(op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : x % y);
      }
    }
    return v;
  };
  try {
    const v = nivel(0);
    if (i < a.length) throw new ErrorExpr(`syntax error: unexpected argument «${a[i]}»`);
    c.escribir(`${v}\n`);
    return vacio(v) ? 1 : 0;
  } catch (e) {
    if (!(e instanceof ErrorExpr)) throw e;
    c.error('CUENTA', `expr: ${e.message}`);
    return 2;
  }
};

export const seq: Comando = (c) => {
  let separador = '\n';
  let igual = false;
  const n: string[] = [];
  const cola = [...c.args];
  while (cola.length) {
    const a = cola.shift()!;
    if (a === '-w' || a === '--equal-width') igual = true;
    else if (/^-s/.test(a)) separador = a.slice(2) || (cola.shift() ?? '');
    else if (/^-f/.test(a)) {
      c.aula('FUERA_DE_AULA', 'La opción -f de «seq» existe en Linux, pero no está en este simulador.');
      return 1;
    } else if (/^-[^\d.]/.test(a)) {
      c.error('OPCION_INCORRECTA', `seq: opción incorrecta -- «${a[1]}»\n${prueba(c)}`);
      return 1;
    } else n.push(a);
  }
  if (!n.length) {
    c.error('FALTA_ARGUMENTO', `seq: falta un operando\n${prueba(c)}`);
    return 1;
  }
  if (n.length > 3) {
    c.error('DEMASIADOS_ARGUMENTOS', `seq: operando extra «${n[3]}»\n${prueba(c)}`);
    return 1;
  }
  const mal = n.find((x) => !/^[-+]?(\d+([.,]\d*)?|[.,]\d+)$/.test(x));
  if (mal !== undefined) {
    c.error('VALOR_INCORRECTO', `seq: argumento de coma flotante inválido: «${mal}»\n${prueba(c)}`);
    return 1;
  }
  const v = n.map((x) => Number(x.replace(',', '.')));
  const [desde, paso, hasta] = v.length === 1 ? [1, 1, v[0]] : v.length === 2 ? [v[0], 1, v[1]] : v;
  if (paso === 0) {
    c.error('VALOR_INCORRECTO', `seq: valor de incremento de cero inválido: «${n[1]}»\n${prueba(c)}`);
    return 1;
  }
  const decimales = Math.max(...n.slice(0, Math.max(1, n.length - 1)).map((x) => /[.,](\d*)$/.exec(x)?.[1].length ?? 0));
  const r: string[] = [];
  const total = Math.floor((hasta - desde) / paso + 1e-9);
  for (let i = 0; i <= total && i < 200_000; i++) r.push((desde + i * paso).toFixed(decimales).replace('.', ','));
  const ancho = Math.max(0, ...r.map((x) => x.length));
  if (r.length) c.escribir(`${(igual ? r.map((x) => (x.startsWith('-') ? `-${x.slice(1).padStart(ancho - 1, '0')}` : x.padStart(ancho, '0'))) : r).join(separador)}\n`);
  return 0;
};
