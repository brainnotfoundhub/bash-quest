// Lo que recuerda cada bash: quién lo usa, dónde está, sus variables, sus funciones y sus trabajos.

import { usuario } from './cuentas';
import type { Nodo } from './parser';
import { type RutaAbs, formatearRuta } from './rutas';
import type { Identidad } from './usuarios';
import type { Vfs } from './vfs';

export interface Variable {
  valor: string;
  lista?: string[];
  exportada: boolean;
}

export interface Trabajo {
  n: number;
  pid: number;
  texto: string;
  estado: 'vivo' | 'hecho' | 'terminado' | 'matado';
  /** Línea en la que acabó por `kill`: bash lo cuenta después de la siguiente. */
  linea: number;
}

export class Estado {
  quien: Identidad;
  cwd: RutaAbs;
  anterior: RutaAbs | null = null;
  vars = new Map<string, Variable>();
  funciones = new Map<string, Nodo>();
  /** `$1`, `$2`… */
  args: string[] = [];
  /** `$0` */
  nombre = 'bash';
  /** `$?` */
  codigo = 0;
  pid = 0;
  /** `$!` */
  ultimoFondo = '';
  /** `$_` */
  ultimaPalabra = '';
  trabajos: Trabajo[] = [];
  /** Nombre del script que se ejecuta, para los errores; `null` en el terminal. */
  script: string | null = null;
  linea = 0;
  /** dash en vez de bash. */
  sh = false;
  /** `bash -x` */
  traza = '';
  /** Funciones en marcha: lo que valían fuera las variables `local`. */
  locales: Map<string, Variable | undefined>[] = [];
  bucles = 0;
  /** Se ejecuta con `source`: dentro vale `return`. */
  incluido = false;
  nivel = 0;

  constructor(quien: Identidad, cwd: RutaAbs) {
    this.quien = quien;
    this.cwd = cwd;
  }

  static deUsuario(vfs: Vfs, quien: Identidad, cwd: RutaAbs): Estado {
    const e = new Estado(quien, cwd);
    const u = usuario(vfs, quien.usuario);
    const casa = u?.casa ?? (quien.uid === 0 ? '/root' : `/home/${quien.usuario}`);
    const poner = (n: string, valor: string) => e.vars.set(n, { valor, exportada: true });
    poner('SHELL', u?.shell ?? '/bin/bash');
    poner('PWD', formatearRuta(cwd));
    poner('LOGNAME', quien.usuario);
    poner('HOME', casa);
    poner('LANG', 'es_ES.UTF-8');
    poner('TERM', 'xterm-256color');
    poner('USER', quien.usuario);
    poner('PATH', '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/games:/usr/local/games:/snap/bin');
    return e;
  }

  /** Copia completa: un `( )`, un tramo de una tubería o una foto del estado. */
  copia(): Estado {
    const e = new Estado(this.quien, this.cwd);
    Object.assign(e, this);
    e.vars = new Map([...this.vars].map(([n, v]) => [n, { ...v, lista: v.lista && [...v.lista] }]));
    e.funciones = new Map(this.funciones);
    e.args = [...this.args];
    e.trabajos = this.trabajos.map((t) => ({ ...t }));
    e.locales = [];
    e.bucles = 0;
    return e;
  }

  /** Un bash nuevo lanzado desde este: solo hereda la carpeta y las variables exportadas. */
  hijo(nombre: string, args: string[]): Estado {
    const e = new Estado(this.quien, this.cwd);
    for (const [n, v] of this.vars) if (v.exportada && !v.lista) e.vars.set(n, { ...v });
    e.nombre = nombre;
    e.args = args;
    e.nivel = this.nivel + 1;
    return e;
  }

  get casa(): string {
    return this.vars.get('HOME')?.valor || '/';
  }

  leer(nombre: string, indice = 0): string {
    const v = this.vars.get(nombre);
    if (!v) return '';
    if (!v.lista) return indice === 0 ? v.valor : '';
    return v.lista[indice < 0 ? v.lista.length + indice : indice] ?? '';
  }

  escribir(nombre: string, valor: string, indice?: number): void {
    const v = this.vars.get(nombre);
    if (indice === undefined && !v?.lista) this.vars.set(nombre, { valor, exportada: v?.exportada ?? false });
    else {
      const lista = v?.lista ?? (v && v.valor !== '' ? [v.valor] : []);
      lista[indice ?? 0] = valor;
      this.vars.set(nombre, { valor: '', lista, exportada: v?.exportada ?? false });
    }
  }
}
