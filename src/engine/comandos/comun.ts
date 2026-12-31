// Lo que comparten las órdenes: entrada y salida, errores y opciones.

import type { CodigoError } from '../errores';
import type { Entrada, Interrupcion } from '../io';
import type { RutaAbs } from '../rutas';
import type { ErrorVfs, Nodo, Resultado, Vfs } from '../vfs';

export interface Ctx {
  nombre: string;
  args: string[];
  vfs: Vfs;
  /** Lo que llega por `|` o `<`; `null` si la entrada es el teclado. */
  entrada: string | null;
  /** La salida va a la pantalla (no a un fichero ni a otra orden). */
  aPantalla: boolean;
  ancho: number;
  alto: number;
  teclado?: Entrada;
  interrupcion?: Interrupcion;
  resolver(texto: string): RutaAbs;
  escribir(texto: string, pintado?: string): void;
  /** Mensaje de error auténtico, sin el salto de línea final. Anota el código para el tutor. */
  error(codigo: CodigoError, texto: string): void;
  /** Aviso del simulador. */
  aula(codigo: CodigoError, texto: string): void;
  limpiar(): void;
}

export type Comando = (c: Ctx) => number | Promise<number>;

export const MENSAJE: Record<ErrorVfs, string> = {
  NO_EXISTE: 'No existe el archivo o el directorio',
  ES_CARPETA: 'Es un directorio',
  NO_ES_CARPETA: 'No es un directorio',
  DENEGADO: 'Permiso denegado',
};

/** `mirar`, y además una `/` final exige que sea una carpeta (`cat nota.txt/`). */
export function mirar(c: Pick<Ctx, 'vfs' | 'resolver'>, texto: string): Resultado<Nodo> {
  if (texto === '') return { ok: false, error: 'NO_EXISTE' };
  const r = c.vfs.mirar(c.resolver(texto));
  return r.ok && r.valor.tipo === 'fichero' && texto.endsWith('/') ? { ok: false, error: 'NO_ES_CARPETA' } : r;
}

export const prueba = (c: Ctx) => `Pruebe '${c.nombre} --help' para más información.`;

export interface Admitidas {
  /** Opciones cortas del simulador. */
  cortas?: string;
  /** Opciones largas del simulador y la corta a la que equivalen. */
  largas?: Record<string, string>;
  /** Opciones cortas que Linux tiene y el simulador no. */
  otras?: string;
  /** Opciones largas que Linux tiene y el simulador no. */
  otrasLargas?: string[];
  /** Código de salida si la opción no existe. */
  codigo?: number;
}

/** Separa opciones y argumentos. `null` si hay una opción que no vale (el error ya está escrito). */
export function opciones(c: Ctx, a: Admitidas): { op: Set<string>; resto: string[] } | null {
  const op = new Set<string>();
  const resto: string[] = [];
  const noHay = (o: string) => {
    c.aula('FUERA_DE_AULA', `La opción ${o} de «${c.nombre}» existe en Linux, pero no está en este simulador.`);
    return null;
  };
  let fin = false;
  for (const x of c.args) {
    if (fin || x === '-' || !x.startsWith('-')) resto.push(x);
    else if (x === '--') fin = true;
    else if (x.startsWith('--')) {
      const nombre = x.slice(2).split('=')[0];
      const corta = a.largas?.[nombre];
      if (corta) op.add(corta);
      else if (a.otrasLargas?.includes(nombre)) return noHay(`--${nombre}`);
      else {
        c.error('OPCION_INCORRECTA', `${c.nombre}: unrecognized option '${x}'\n${prueba(c)}`);
        return null;
      }
    } else
      for (const o of x.slice(1)) {
        if (a.cortas?.includes(o)) op.add(o);
        else if (a.otras?.includes(o)) return noHay(`-${o}`);
        else {
          c.error('OPCION_INCORRECTA', `${c.nombre}: opción incorrecta -- «${o}»\n${prueba(c)}`);
          return null;
        }
      }
  }
  return { op, resto };
}

/** Lee del teclado hasta Ctrl+D, o usa lo que llega por `|` o `<`. */
export async function leerEntrada(c: Ctx, porLinea?: (l: string) => void): Promise<string> {
  if (c.entrada !== null) return c.entrada;
  let todo = '';
  for (;;) {
    const l = (await c.teclado?.leerLinea()) ?? null;
    if (l === null) return todo;
    todo += `${l}\n`;
    porLinea?.(`${l}\n`);
  }
}

/** Contenido de un fichero, o el error de Linux que toque. */
export function leerFichero(c: Ctx, texto: string): Resultado<string> {
  const r = mirar(c, texto);
  if (!r.ok) return r;
  if (r.valor.tipo === 'carpeta') return { ok: false, error: 'ES_CARPETA' };
  return c.vfs.leer(r.valor);
}

export const base = (ruta: string): string => ruta.replace(/\/+$/, '').split('/').pop() || '/';
export const unir = (carpeta: string, nombre: string): string => (carpeta.endsWith('/') ? carpeta + nombre : `${carpeta}/${nombre}`);
