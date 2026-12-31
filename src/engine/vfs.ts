// Disco simulado, en su versión mínima: lo justo para crear escenarios, validarlos y guardarlos.
// Faltan propietarios, permisos y enlaces, que llegan con el motor.

import { type RutaAbs, nombreFinal, rutaPadre } from './rutas';

export interface Fichero {
  tipo: 'fichero';
  nombre: string;
  mtime: Date;
  contenido: string;
}

export interface Carpeta {
  tipo: 'carpeta';
  nombre: string;
  mtime: Date;
  hijos: Map<string, Nodo>;
}

export type Nodo = Fichero | Carpeta;

export interface FicheroSemilla {
  contenido: string;
  /** `dd/mm/aaaa hh:mm` o ISO. */
  mtime?: string;
}

/** Un texto es un fichero; un objeto con `contenido` de texto, un fichero con opciones; otro objeto, una carpeta. */
export type NodoSemilla = string | FicheroSemilla | { [nombre: string]: NodoSemilla };

/** Contenido de `/`. */
export type SemillaVfs = { [nombre: string]: NodoSemilla };

export type ErrorVfs = 'NO_EXISTE' | 'ES_CARPETA' | 'NO_ES_CARPETA';
export type Resultado<T = void> = { ok: true; valor: T } | { ok: false; error: ErrorVfs };

const ok = <T>(valor: T): Resultado<T> => ({ ok: true, valor });
const fallo = (error: ErrorVfs) => ({ ok: false, error }) as const;

export interface Reloj {
  ahora(): Date;
}

/** Reloj de un escenario: sigue corriendo, pero se puede cambiar sin tocar el del PC. */
export class RelojAjustable implements Reloj {
  private desfase: number;

  constructor(desfase = 0) {
    this.desfase = desfase;
  }
  ahora(): Date {
    return new Date(Date.now() + this.desfase);
  }
  ajustar(nueva: Date): void {
    this.desfase = nueva.getTime() - Date.now();
  }
  copia(): RelojAjustable {
    return new RelojAjustable(this.desfase);
  }
}

/** Interpreta `dd/mm/aaaa hh:mm` o ISO. */
export function leerFecha(texto: string): Date {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?$/.exec(texto.trim());
  const d = m ? new Date(+m[3], +m[2] - 1, +m[1], +(m[4] ?? 0), +(m[5] ?? 0)) : new Date(texto);
  if (Number.isNaN(d.getTime())) throw new Error(`Fecha no válida en la semilla: ${texto}`);
  return d;
}

export function esFicheroSemilla(n: NodoSemilla): n is string | FicheroSemilla {
  return typeof n === 'string' || typeof n.contenido === 'string';
}

export class Vfs {
  readonly reloj: Reloj;
  raiz: Carpeta;

  constructor(semilla: SemillaVfs = {}, opciones: { reloj?: Reloj } = {}) {
    this.reloj = opciones.reloj ?? new RelojAjustable();
    this.raiz = this.nuevaCarpeta('');
    this.aplicarSemilla(semilla);
  }

  private nuevaCarpeta(nombre: string): Carpeta {
    return { tipo: 'carpeta', nombre, mtime: this.reloj.ahora(), hijos: new Map() };
  }

  /** Añade o sustituye nodos. Sirve también para el `setup` de un reto, que es un parche. */
  aplicarSemilla(semilla: SemillaVfs): void {
    this.sembrar(this.raiz, semilla);
  }

  private sembrar(carpeta: Carpeta, arbol: SemillaVfs): void {
    for (const [nombre, valor] of Object.entries(arbol)) {
      if (nombre === '' || nombre === '.' || nombre === '..' || nombre.includes('/')) throw new Error(`Nombre no válido en la semilla: ${nombre}`);
      if (esFicheroSemilla(valor)) {
        const f: FicheroSemilla = typeof valor === 'string' ? { contenido: valor } : valor;
        carpeta.hijos.set(nombre, { tipo: 'fichero', nombre, contenido: f.contenido, mtime: f.mtime ? leerFecha(f.mtime) : this.reloj.ahora() });
        continue;
      }
      let hijo = carpeta.hijos.get(nombre);
      if (hijo?.tipo !== 'carpeta') {
        hijo = this.nuevaCarpeta(nombre);
        carpeta.hijos.set(nombre, hijo);
      }
      this.sembrar(hijo, valor);
    }
  }

  buscar(ruta: RutaAbs): Nodo | null {
    let actual: Nodo = this.raiz;
    for (const parte of ruta.partes) {
      const sig: Nodo | undefined = actual.tipo === 'carpeta' ? actual.hijos.get(parte) : undefined;
      if (!sig) return null;
      actual = sig;
    }
    return actual;
  }

  esCarpeta(ruta: RutaAbs): boolean {
    return this.buscar(ruta)?.tipo === 'carpeta';
  }

  leerFichero(ruta: RutaAbs): Resultado<string> {
    const n = this.buscar(ruta);
    if (!n) return fallo('NO_EXISTE');
    return n.tipo === 'fichero' ? ok(n.contenido) : fallo('ES_CARPETA');
  }

  escribirFichero(ruta: RutaAbs, contenido: string): Resultado {
    const padre = rutaPadre(ruta);
    if (!padre) return fallo('ES_CARPETA');
    const carpeta = this.buscar(padre);
    if (!carpeta) return fallo('NO_EXISTE');
    if (carpeta.tipo !== 'carpeta') return fallo('NO_ES_CARPETA');
    const nombre = nombreFinal(ruta);
    if (carpeta.hijos.get(nombre)?.tipo === 'carpeta') return fallo('ES_CARPETA');
    carpeta.hijos.set(nombre, { tipo: 'fichero', nombre, contenido, mtime: this.reloj.ahora() });
    return ok(undefined);
  }

  /** Crea la carpeta y las intermedias que falten. */
  crearCarpeta(ruta: RutaAbs): Resultado {
    let actual = this.raiz;
    for (const parte of ruta.partes) {
      let sig = actual.hijos.get(parte);
      if (!sig) {
        sig = this.nuevaCarpeta(parte);
        actual.hijos.set(parte, sig);
      }
      if (sig.tipo !== 'carpeta') return fallo('NO_ES_CARPETA');
      actual = sig;
    }
    return ok(undefined);
  }
}

// ------------------------------------------------------------------ guardar en JSON

type NodoJson = { n: string; m: string; c: string } | { n: string; m: string; h: NodoJson[] };

export interface VfsJson {
  version: 1;
  raiz: NodoJson;
}

function aJson(n: Nodo): NodoJson {
  const base = { n: n.nombre, m: n.mtime.toISOString() };
  return n.tipo === 'fichero' ? { ...base, c: n.contenido } : { ...base, h: [...n.hijos.values()].map(aJson) };
}

function deJson(j: NodoJson): Nodo {
  const mtime = new Date(j.m);
  if ('c' in j) return { tipo: 'fichero', nombre: j.n, mtime, contenido: j.c };
  return { tipo: 'carpeta', nombre: j.n, mtime, hijos: new Map(j.h.map((h) => [h.n, deJson(h)])) };
}

export function serializarVfs(vfs: Vfs): VfsJson {
  return { version: 1, raiz: aJson(vfs.raiz) };
}

export function deserializarVfs(json: VfsJson, opciones: { reloj?: Reloj } = {}): Vfs {
  if (json.version !== 1) throw new Error(`Versión de disco no soportada: ${String(json.version)}`);
  const raiz = deJson(json.raiz);
  if (raiz.tipo !== 'carpeta') throw new Error('La raíz del disco no es una carpeta');
  const vfs = new Vfs({}, opciones);
  vfs.raiz = raiz;
  return vfs;
}
