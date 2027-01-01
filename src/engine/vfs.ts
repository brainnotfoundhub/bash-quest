// Disco simulado: carpetas y ficheros con dueño, grupo y permisos. No hay enlaces simbólicos.

import { type RutaAbs, nombreFinal, rutaPadre } from './rutas';
import { type Identidad, NEO, type Propiedad, propiedadInicial, propiedadNueva, puede } from './usuarios';

export interface Fichero extends Propiedad {
  tipo: 'fichero';
  nombre: string;
  mtime: Date;
  contenido: string;
}

export interface Carpeta extends Propiedad {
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
  modo?: number;
  dueno?: string;
  grupo?: string;
}

/** Un texto es un fichero; un objeto con `contenido` de texto, un fichero con opciones; otro objeto, una carpeta. */
export type NodoSemilla = string | FicheroSemilla | { [nombre: string]: NodoSemilla };

/** Contenido de `/`. */
export type SemillaVfs = { [nombre: string]: NodoSemilla };

export type ErrorVfs = 'NO_EXISTE' | 'ES_CARPETA' | 'NO_ES_CARPETA' | 'DENEGADO';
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
  /** Quién está ejecutando órdenes ahora. Lo cambian `sudo` y `su`. */
  quien: Identidad = NEO;

  constructor(semilla: SemillaVfs = {}, opciones: { reloj?: Reloj } = {}) {
    this.reloj = opciones.reloj ?? new RelojAjustable();
    this.raiz = this.nuevaCarpeta('', propiedadInicial({ partes: [] }, true));
    this.aplicarSemilla(semilla);
  }

  private nuevaCarpeta(nombre: string, propiedad: Propiedad): Carpeta {
    return { tipo: 'carpeta', nombre, mtime: this.reloj.ahora(), ...propiedad, hijos: new Map() };
  }

  /** Añade o sustituye nodos. Sirve también para el `setup` de un reto, que es un parche. */
  aplicarSemilla(semilla: SemillaVfs): void {
    this.sembrar(this.raiz, semilla, []);
  }

  private sembrar(carpeta: Carpeta, arbol: SemillaVfs, base: string[]): void {
    for (const [nombre, valor] of Object.entries(arbol)) {
      // `'.'` lleva el dueño y los permisos de la propia carpeta.
      if (nombre === '.' && typeof valor === 'object') {
        const { modo, dueno, grupo } = valor as FicheroSemilla;
        carpeta.modo = modo ?? carpeta.modo;
        carpeta.dueno = dueno ?? carpeta.dueno;
        carpeta.grupo = grupo ?? dueno ?? carpeta.grupo;
        continue;
      }
      if (nombre === '' || nombre === '.' || nombre === '..' || nombre.includes('/')) throw new Error(`Nombre no válido en la semilla: ${nombre}`);
      if (esFicheroSemilla(valor)) {
        const inicial = propiedadInicial({ partes: [...base, nombre] }, false);
        const f: FicheroSemilla = typeof valor === 'string' ? { contenido: valor } : valor;
        carpeta.hijos.set(nombre, {
          tipo: 'fichero',
          nombre,
          contenido: f.contenido,
          mtime: f.mtime ? leerFecha(f.mtime) : this.reloj.ahora(),
          modo: f.modo ?? inicial.modo,
          dueno: f.dueno ?? inicial.dueno,
          grupo: f.grupo ?? f.dueno ?? inicial.grupo,
        });
        continue;
      }
      let hijo = carpeta.hijos.get(nombre);
      if (hijo?.tipo !== 'carpeta') {
        hijo = this.nuevaCarpeta(nombre, propiedadInicial({ partes: [...base, nombre] }, true));
        carpeta.hijos.set(nombre, hijo);
      }
      this.sembrar(hijo, valor, [...base, nombre]);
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

  /** Como `buscar`, pero con las reglas del sistema: para pasar por una carpeta hace falta su permiso `x`. */
  mirar(ruta: RutaAbs): Resultado<Nodo> {
    let actual: Nodo = this.raiz;
    for (const parte of ruta.partes) {
      if (actual.tipo !== 'carpeta') return fallo('NO_ES_CARPETA');
      if (!this.puede(actual, 1)) return fallo('DENEGADO');
      const sig = actual.hijos.get(parte);
      if (!sig) return fallo('NO_EXISTE');
      actual = sig;
    }
    return ok(actual);
  }

  /** Contenido de un fichero, si quien pregunta puede leerlo. */
  leer(n: Fichero): Resultado<string> {
    return this.puede(n, 4) ? ok(n.contenido) : fallo('DENEGADO');
  }

  /** La carpeta de `ruta`, si quien pregunta puede crear o quitar cosas en ella. */
  carpetaPara(ruta: RutaAbs): Resultado<Carpeta> {
    const r = this.mirar(rutaPadre(ruta) ?? ruta);
    if (!r.ok) return r;
    if (r.valor.tipo !== 'carpeta') return fallo('NO_ES_CARPETA');
    return this.puede(r.valor, 2) && this.puede(r.valor, 1) ? ok(r.valor) : fallo('DENEGADO');
  }

  /** Lo que hace una orden al escribir: crea el fichero o cambia el que hay, si tiene permiso. */
  escribir(ruta: RutaAbs, contenido: string, anadir = false): Resultado {
    const n = this.mirar(ruta);
    if (n.ok) {
      if (n.valor.tipo === 'carpeta') return fallo('ES_CARPETA');
      if (!this.puede(n.valor, 2)) return fallo('DENEGADO');
      n.valor.contenido = anadir ? n.valor.contenido + contenido : contenido;
      n.valor.mtime = this.reloj.ahora();
      return ok(undefined);
    }
    if (n.error !== 'NO_EXISTE') return n;
    const c = this.carpetaPara(ruta);
    if (!c.ok) return c;
    this.poner(c.valor, { tipo: 'fichero', nombre: nombreFinal(ruta), contenido, mtime: this.reloj.ahora(), ...propiedadNueva(this.quien, false) });
    return ok(undefined);
  }

  poner(carpeta: Carpeta, nodo: Nodo): void {
    carpeta.hijos.set(nodo.nombre, nodo);
    carpeta.mtime = this.reloj.ahora();
  }

  quitar(carpeta: Carpeta, nombre: string): void {
    carpeta.hijos.delete(nombre);
    carpeta.mtime = this.reloj.ahora();
  }

  carpetaNueva(nombre: string): Carpeta {
    return this.nuevaCarpeta(nombre, propiedadNueva(this.quien, true));
  }

  /** 4 = leer, 2 = escribir, 1 = ejecutar o entrar, para quien está ejecutando órdenes. */
  puede(n: Nodo, bit: 1 | 2 | 4): boolean {
    return puede(this.quien, n, bit);
  }

  esCarpeta(ruta: RutaAbs): boolean {
    return this.buscar(ruta)?.tipo === 'carpeta';
  }

  leerFichero(ruta: RutaAbs): Resultado<string> {
    const n = this.buscar(ruta);
    if (!n) return fallo('NO_EXISTE');
    return n.tipo === 'fichero' ? ok(n.contenido) : fallo('ES_CARPETA');
  }

  /** Sin mirar permisos: para el juego, no para las órdenes. */
  escribirFichero(ruta: RutaAbs, contenido: string): Resultado {
    const padre = rutaPadre(ruta);
    if (!padre) return fallo('ES_CARPETA');
    const carpeta = this.buscar(padre);
    if (!carpeta) return fallo('NO_EXISTE');
    if (carpeta.tipo !== 'carpeta') return fallo('NO_ES_CARPETA');
    const nombre = nombreFinal(ruta);
    const previo = carpeta.hijos.get(nombre);
    if (previo?.tipo === 'carpeta') return fallo('ES_CARPETA');
    const { modo, dueno, grupo } = previo ?? propiedadInicial(ruta, false);
    carpeta.hijos.set(nombre, { tipo: 'fichero', nombre, contenido, mtime: this.reloj.ahora(), modo, dueno, grupo });
    return ok(undefined);
  }

  /** Crea la carpeta y las intermedias que falten, sin mirar permisos. */
  crearCarpeta(ruta: RutaAbs): Resultado {
    let actual = this.raiz;
    for (const [i, parte] of ruta.partes.entries()) {
      let sig = actual.hijos.get(parte);
      if (!sig) {
        sig = this.nuevaCarpeta(parte, propiedadInicial({ partes: ruta.partes.slice(0, i + 1) }, true));
        actual.hijos.set(parte, sig);
      }
      if (sig.tipo !== 'carpeta') return fallo('NO_ES_CARPETA');
      actual = sig;
    }
    return ok(undefined);
  }
}

// ------------------------------------------------------------------ guardar en JSON

/** `p`: permisos, dueño y grupo. */
type NodoJson = { n: string; m: string; p?: [number, string, string] } & ({ c: string } | { h: NodoJson[] });

export interface VfsJson {
  version: 1;
  raiz: NodoJson;
}

function aJson(n: Nodo): NodoJson {
  const base = { n: n.nombre, m: n.mtime.toISOString(), p: [n.modo, n.dueno, n.grupo] as [number, string, string] };
  return n.tipo === 'fichero' ? { ...base, c: n.contenido } : { ...base, h: [...n.hijos.values()].map(aJson) };
}

function deJson(j: NodoJson, base: string[]): Nodo {
  const partes = j.n === '' ? [] : [...base, j.n];
  const inicial = propiedadInicial({ partes }, 'h' in j);
  const [modo, dueno, grupo] = j.p ?? [inicial.modo, inicial.dueno, inicial.grupo];
  const comun = { nombre: j.n, mtime: new Date(j.m), modo, dueno, grupo };
  if ('c' in j) return { tipo: 'fichero', ...comun, contenido: j.c };
  return { tipo: 'carpeta', ...comun, hijos: new Map(j.h.map((h) => [h.n, deJson(h, partes)])) };
}

export function serializarVfs(vfs: Vfs): VfsJson {
  return { version: 1, raiz: aJson(vfs.raiz) };
}

export function deserializarVfs(json: VfsJson, opciones: { reloj?: Reloj } = {}): Vfs {
  if (json.version !== 1) throw new Error(`Versión de disco no soportada: ${String(json.version)}`);
  const raiz = deJson(json.raiz, []);
  if (raiz.tipo !== 'carpeta') throw new Error('La raíz del disco no es una carpeta');
  const vfs = new Vfs({}, opciones);
  vfs.raiz = raiz;
  return vfs;
}
