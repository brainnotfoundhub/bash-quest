// Transparencias de clase: qué sale en cada presentación, en qué clic y cómo se avanza. Sin React.

import { MISIONES } from '../content/missions';
import type { MissionDef } from '../content/missions/types';
import { type Bloque, type Diapo, TRANSPARENCIAS, type Transparencias } from '../content/transparencias';

export type Vista =
  | { t: 'portada'; notas: string }
  | { t: 'diapo'; diapo: Diapo; notas: string }
  | { t: 'ordenes'; notas: string }
  | { t: 'repaso'; notas: string }
  | { t: 'final'; notas: string };

export interface Presentacion {
  mision: MissionDef;
  datos: Transparencias;
  vistas: Vista[];
}

/** Dónde va la explicación: `diapo` empieza en 0 y `paso` son los clics dados en ella. */
export interface Posicion {
  mision: number;
  diapo: number;
  paso: number;
}

const hechas = new Map<number, Presentacion>();

export function presentacionDe(numero: number): Presentacion | null {
  const ya = hechas.get(numero);
  if (ya) return ya;
  const mision = MISIONES.find((m) => m.numero === numero);
  const datos = TRANSPARENCIAS.find((x) => x.mision === numero);
  if (!mision || !datos) return null;
  const p: Presentacion = {
    mision,
    datos,
    vistas: [
      { t: 'portada', notas: datos.notasPortada },
      ...datos.diapos.map((diapo): Vista => ({ t: 'diapo', diapo, notas: diapo.notas })),
      { t: 'ordenes', notas: '**Copiad este resumen** en el cuaderno.\n\nPregunta antes del repaso: ¿hay alguna que **no os haya quedado clara**?' },
      {
        t: 'repaso',
        notas: 'Lee la situación, **espera la respuesta** de la clase y haz clic.\n\nSi fallan alguna, **vuelve a su transparencia** antes de empezar la misión.',
      },
      {
        t: 'final',
        notas: '**Deja esta transparencia puesta** mientras juegan.\n\nSi termináis pronto, podéis hacer el **reto extra** de la misión.',
      },
    ],
  };
  hechas.set(numero, p);
  return p;
}

export const tituloDe = (v: Vista, p: Presentacion): string =>
  ({
    portada: p.mision.titulo,
    diapo: v.t === 'diapo' ? v.diapo.titulo : '',
    ordenes: p.datos.tituloOrdenes ?? 'Las órdenes de esta misión',
    repaso: '¿Qué escribirías?',
    final: 'Os toca',
  })[v.t];

export type LineaConsola = { paso: number } & ({ prompt: string; orden: string } | { salida: string });

/** `$ ` a secas, o un prompt completo como `alumno@aula:~$ `. */
const PROMPT = /^(\$ |[\w.-]+@[\w.-]+:[^$#]*[$#] )(.*)$/;

/** La respuesta de una orden sale con un clic, junto con la orden siguiente. */
export function lineasConsola(lineas: readonly string[]): LineaConsola[] {
  let orden = -1;
  return lineas.map((l) => {
    const m = PROMPT.exec(l);
    if (!m) return { paso: orden + 1, salida: l };
    orden++;
    return { paso: orden, prompt: m[1], orden: m[2] };
  });
}

/** Clics que necesita un bloque para verse entero. */
export function clicsBloque(b: Bloque): number {
  switch (b.t) {
    case 'consola':
      return Math.max(0, ...lineasConsola(b.lineas).map((l) => l.paso));
    case 'piezas':
      return b.piezas.length;
    case 'nota':
    case 'pregunta':
      return 1;
    case 'dos':
      return clicsBloque(b.izq) + clicsBloque(b.der);
    case 'rotulo':
      return clicsBloque(b.bloque);
    default:
      return 0;
  }
}

export function clicsVista(v: Vista, datos: Transparencias): number {
  if (v.t === 'repaso') return datos.repaso.length;
  if (v.t === 'diapo') return v.diapo.cuerpo.reduce((n, b) => n + clicsBloque(b), 0);
  return 0;
}

/** Posición válida más cercana (llega de otra ventana o de la dirección). */
export function ajustar(pos: Posicion): Posicion {
  const p = presentacionDe(pos.mision) ?? presentacionDe(1);
  if (!p) return { mision: 1, diapo: 0, paso: 0 }; // todavía no hay ninguna
  const diapo = Math.min(Math.max(0, Math.trunc(pos.diapo) || 0), p.vistas.length - 1);
  const paso = Math.min(Math.max(0, Math.trunc(pos.paso) || 0), clicsVista(p.vistas[diapo], p.datos));
  return { mision: p.mision.numero, diapo, paso };
}

export function siguiente(pos: Posicion): Posicion {
  const p = presentacionDe(pos.mision)!;
  if (pos.paso < clicsVista(p.vistas[pos.diapo], p.datos)) return { ...pos, paso: pos.paso + 1 };
  return pos.diapo < p.vistas.length - 1 ? { ...pos, diapo: pos.diapo + 1, paso: 0 } : pos;
}

/** Hacia atrás, la transparencia anterior sale entera: ya se había explicado. */
export function anterior(pos: Posicion): Posicion {
  const p = presentacionDe(pos.mision)!;
  if (pos.paso > 0) return { ...pos, paso: pos.paso - 1 };
  if (pos.diapo === 0) return pos;
  return { ...pos, diapo: pos.diapo - 1, paso: clicsVista(p.vistas[pos.diapo - 1], p.datos) };
}

export type Tono = 'orden' | 'opcion' | 'ruta' | 'texto';

/**
 * Colores de una orden: verde el comando, ámbar la opción, azul la ruta y blanco lo demás. Un argumento
 * es ruta si lleva `/`, `~` o una extensión. Provisional: se ajusta al escribir las transparencias.
 */
export function colorear(linea: string): [texto: string, tono: Tono][] {
  if (/^\s*#/.test(linea)) return [[linea, 'texto']];
  let comando = true;
  return (linea.match(/\s+|(?:"[^"]*"|'[^']*'|[^\s"'])+|["']/g) ?? []).map((trozo): [string, Tono] => {
    if (/^\s+$/.test(trozo)) return [trozo, 'texto'];
    if (/^(\|\|?|&&?|;)$/.test(trozo)) {
      comando = true;
      return [trozo, 'texto'];
    }
    if (/^\d?(>>?|<)$/.test(trozo)) return [trozo, 'texto'];
    if (comando) {
      comando = false;
      return [trozo, 'orden'];
    }
    if (/^-/.test(trozo)) return [trozo, 'opcion'];
    return [trozo, /^~|\/|\.\w+["']?$/.test(trozo) ? 'ruta' : 'texto'];
  });
}
