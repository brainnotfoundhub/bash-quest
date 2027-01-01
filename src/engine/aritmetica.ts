// Las cuentas de `$(( ))`, `$[ ]` y `for (( ))`: solo números enteros.

export interface Memoria {
  leer(nombre: string, indice?: number): string;
  escribir(nombre: string, valor: string, indice?: number): void;
}

/** El mensaje va completo, como lo escribe bash. */
export class ErrorCuenta extends Error {}

const BINARIOS: [string, number][] = [
  ['||', 1], ['&&', 2], ['|', 3], ['^', 4], ['&', 5], ['==', 6], ['!=', 6], ['<=', 7], ['>=', 7], ['<<', 8], ['>>', 8], ['<', 7], ['>', 7], ['+', 9], ['-', 9], ['**', 11], ['*', 10], ['/', 10], ['%', 10],
];
const ASIGNAR = /^(?:<<|>>|[-+*/%&|^])?=(?!=)/;

export function calcular(texto: string, m: Memoria, nivel = 0): number {
  const s = texto.trim();
  let i = 0;
  let ultima = 0;
  const saltar = () => {
    while (/\s/.test(s[i] ?? '')) i++;
  };
  const mal = (que: string, desde = i): never => {
    throw new ErrorCuenta(`${s}: ${que} (el elemento de error es "${s.slice(desde) || s.slice(ultima)}")`);
  };
  const operador = (): [string, number] | null => {
    saltar();
    if (ASIGNAR.test(s.slice(i))) return null;
    return BINARIOS.find(([o]) => s.startsWith(o, i)) ?? null;
  };

  const primario = (): number => {
    saltar();
    const ini = i;
    const signo = /^(\+\+|--)\s*([A-Za-z_]\w*)/.exec(s.slice(i));
    if (signo) {
      i += signo[0].length;
      const v = valor(signo[2]) + (signo[1] === '++' ? 1 : -1);
      m.escribir(signo[2], String(v));
      return v;
    }
    const c = s[i];
    if (c === '+' || c === '-' || c === '!' || c === '~') {
      ultima = i++;
      const v = primario();
      return c === '-' ? -v : c === '!' ? +!v : c === '~' ? ~v : v;
    }
    if (c === '(') {
      ultima = i++;
      const v = expresion();
      saltar();
      if (s[i] !== ')') mal("falta un `)'");
      ultima = i++;
      return v;
    }
    const n = /^(0[xX][0-9a-fA-F]+|\d+)/.exec(s.slice(i));
    if (n) {
      ultima = i;
      i += n[0].length;
      if (/[A-Za-z_]/.test(s[i] ?? '')) mal('valor demasiado grande para la base', ini);
      if (/^0[0-9]*[89]/.test(n[0])) mal('valor demasiado grande para la base', ini);
      return /^0\d/.test(n[0]) ? Number.parseInt(n[0], 8) : Number(n[0]);
    }
    const v = /^[A-Za-z_]\w*/.exec(s.slice(i));
    if (!v) return mal(i >= s.length || BINARIOS.some(([o]) => s.startsWith(o, i)) || c === ')' ? 'error sintáctico: se esperaba un operando' : 'error sintáctico: se esperaba un operando', i >= s.length ? ultima : i);
    ultima = i;
    i += v[0].length;
    let indice: number | undefined;
    if (s[i] === '[') {
      const f = s.indexOf(']', i);
      if (f < 0) mal("falta un `]'");
      indice = calcular(s.slice(i + 1, f), m, nivel + 1);
      i = f + 1;
    }
    saltar();
    const post = /^(\+\+|--)/.exec(s.slice(i));
    if (post) {
      i += 2;
      const x = valor(v[0], indice);
      m.escribir(v[0], String(x + (post[0] === '++' ? 1 : -1)), indice);
      return x;
    }
    const a = ASIGNAR.exec(s.slice(i));
    if (a) {
      ultima = i;
      i += a[0].length;
      const d = asignacion();
      const x = a[0] === '=' ? d : operar(a[0].slice(0, -1), valor(v[0], indice), d);
      m.escribir(v[0], String(x), indice);
      return x;
    }
    return valor(v[0], indice);
  };

  /** Una variable vale lo que vale la cuenta que tiene dentro; vacía, 0. */
  const valor = (nombre: string, indice?: number): number => {
    const t = m.leer(nombre, indice).trim();
    if (t === '') return 0;
    if (/^-?\d+$/.test(t) && !/^-?0\d/.test(t)) return Number(t);
    if (nivel > 20) return mal('se ha superado el nivel de recursión de la expresión');
    return calcular(t, m, nivel + 1);
  };

  const operar = (o: string, a: number, b: number): number => {
    switch (o) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/':
      case '%':
        if (b === 0) throw new ErrorCuenta(`${s}: división por 0 (el elemento de error es "${s.slice(ultima)}")`);
        return o === '/' ? Math.trunc(a / b) : a % b;
      case '**':
        if (b < 0) return mal('exponente menor que 0', ultima);
        return a ** b;
      case '==': return +(a === b);
      case '!=': return +(a !== b);
      case '<': return +(a < b);
      case '>': return +(a > b);
      case '<=': return +(a <= b);
      case '>=': return +(a >= b);
      case '<<': return a << b;
      case '>>': return a >> b;
      case '&': return a & b;
      case '|': return a | b;
      default: return a ^ b;
    }
  };

  const binario = (minimo: number): number => {
    let a = primario();
    for (;;) {
      const o = operador();
      if (!o || o[1] < minimo) return a;
      ultima = i;
      i += o[0].length;
      const b = binario(o[0] === '**' ? o[1] : o[1] + 1);
      a = o[0] === '&&' ? +(a !== 0 && b !== 0) : o[0] === '||' ? +(a !== 0 || b !== 0) : operar(o[0], a, b);
      a = a === 0 ? 0 : a;
    }
  };

  const asignacion = (): number => {
    const a = binario(1);
    saltar();
    if (s[i] !== '?') return a;
    i++;
    const x = expresion();
    saltar();
    if (s[i] !== ':') mal('se esperaba `:\' para una expresión condicional');
    i++;
    const y = asignacion();
    return a ? x : y;
  };

  const expresion = (): number => {
    let v = asignacion();
    for (saltar(); s[i] === ','; saltar()) {
      i++;
      v = asignacion();
    }
    return v;
  };

  if (s === '') return 0;
  const r = expresion();
  saltar();
  if (i < s.length) mal(/[\w(]/.test(s[i]) ? 'error sintáctico en la expresión' : s[i] === '=' ? 'se intentó asignar a algo que no es una variable' : 'error sintáctico: operador aritmético no válido');
  return r;
}
