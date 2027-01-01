// Las comprobaciones de `[ ]` y `test`.

import { type Ctx, mirar } from './comun';
import { tamano } from './ls';

type Mal = { error: string; sh?: string };
const UNARIOS = new Set(['-e', '-f', '-d', '-r', '-w', '-x', '-s', '-z', '-n', '-O', '-G', '-L', '-h', '-c', '-b', '-p', '-S', '-u', '-g', '-k', '-a', '-t', '-v']);
const BINARIOS = new Set(['=', '==', '!=', '<', '>', '-eq', '-ne', '-lt', '-le', '-gt', '-ge', '-nt', '-ot', '-ef']);

/** Resultado, o el error de bash. */
export function condicion(args: string[], c: Ctx): boolean | Mal {
  let i = 0;
  const mal = (error: string, sh?: string): never => {
    throw { error, sh } satisfies Mal;
  };

  const unario = (o: string, a: string): boolean => {
    if (o === '-z') return a === '';
    if (o === '-n') return a !== '';
    if (o === '-v') return c.estado.vars.has(a);
    if (o === '-t') return true;
    const r = mirar(c, a);
    if (!r.ok) return false;
    const n = r.valor;
    switch (o) {
      case '-f': return n.tipo === 'fichero';
      case '-d': return n.tipo === 'carpeta';
      case '-r': return c.vfs.puede(n, 4);
      case '-w': return c.vfs.puede(n, 2);
      case '-x': return c.vfs.puede(n, 1);
      case '-s': return tamano(n) > 0;
      case '-O': return n.dueno === c.vfs.quien.usuario;
      case '-G': return n.grupo === c.vfs.quien.grupo;
      case '-u': return (n.modo & 0o4000) !== 0;
      case '-g': return (n.modo & 0o2000) !== 0;
      case '-k': return (n.modo & 0o1000) !== 0;
      case '-e':
      case '-a': return true;
      default: return false;
    }
  };
  const binario = (a: string, o: string, b: string): boolean => {
    switch (o) {
      case '==':
        if (c.estado.sh) mal('', `${a}: unexpected operator`);
        return a === b;
      case '=': return a === b;
      case '!=': return a !== b;
      case '<': return a < b;
      case '>': return a > b;
      case '-nt':
      case '-ot': {
        const [x, y] = [mirar(c, a), mirar(c, b)];
        const [t, u] = [x, y].map((n) => (n.ok ? n.valor.mtime.getTime() : 0));
        return o === '-nt' ? t > u : t < u;
      }
      case '-ef': {
        const [x, y] = [mirar(c, a), mirar(c, b)];
        return x.ok && y.ok && x.valor === y.valor;
      }
    }
    const [x, y] = [a, b].map((v) => (/^\s*[-+]?\d+\s*$/.test(v) ? Number(v) : mal(`${v}: se esperaba una expresión entera`, `Illegal number: ${v}`)));
    return o === '-eq' ? x === y : o === '-ne' ? x !== y : o === '-lt' ? x < y : o === '-le' ? x <= y : o === '-gt' ? x > y : x >= y;
  };

  // Con pocos argumentos, bash decide por la cantidad.
  const pocos = (a: string[]): boolean | null => {
    if (a.length === 0) return false;
    if (a.length === 1) return a[0] !== '';
    if (a.length === 2) {
      if (a[0] === '!') return a[1] === '';
      if (UNARIOS.has(a[0])) return unario(a[0], a[1]);
      return mal(`${a[0]}: se esperaba un operador unario`, `${a[0]}: unexpected operator`);
    }
    if (a.length === 3) {
      if (BINARIOS.has(a[1])) return binario(a[0], a[1], a[2]);
      if (a[1] === '-a') return a[0] !== '' && a[2] !== '';
      if (a[1] === '-o') return a[0] !== '' || a[2] !== '';
      if (a[0] === '!') return !pocos(a.slice(1));
      if (a[0] === '(' && a[2] === ')') return a[1] !== '';
      return mal(`${a[1]}: se esperaba un operador binario`, `${a[0]}: unexpected operator`);
    }
    if (a.length === 4 && a[0] === '!') return !pocos(a.slice(1));
    return null;
  };

  const primario = (): boolean => {
    if (i >= args.length) return mal('se esperaba un argumento', 'argument expected');
    const a = args[i];
    if (a === '!') {
      i++;
      return !primario();
    }
    if (a === '(') {
      i++;
      const v = o();
      if (args[i] !== ')') mal("se esperaba `)'", 'closing paren expected');
      i++;
      return v;
    }
    if (i + 2 < args.length && BINARIOS.has(args[i + 1])) {
      i += 3;
      return binario(a, args[i - 2], args[i - 1]);
    }
    if (UNARIOS.has(a) && i + 1 < args.length) {
      i += 2;
      return unario(a, args[i - 1]);
    }
    i++;
    return a !== '';
  };
  const y = (): boolean => {
    let v = primario();
    while (args[i] === '-a') {
      i++;
      const w = primario();
      v = v && w;
    }
    return v;
  };
  const o = (): boolean => {
    let v = y();
    while (args[i] === '-o') {
      i++;
      const w = y();
      v = v || w;
    }
    return v;
  };

  try {
    const corto = pocos(args);
    if (corto !== null) return corto;
    const v = o();
    if (i < args.length) mal('demasiados argumentos', `${args[i]}: unexpected operator`);
    return v;
  } catch (e) {
    if (e instanceof Error) throw e;
    return e as Mal;
  }
}
