// Tipos de contenido: misiones, retos extra y tareas de La Prueba.

import type { NodoSemilla, SemillaVfs } from '../../engine';

/** Escenarios: ver `SemillaVfs` en el motor. */
export type SeedNode = NodoSemilla;
export type VfsSeed = SemillaVfs;

export type FsAssert =
  | { existe: string }
  | { noExiste: string }
  | { esCarpeta: string }
  | { esFichero: string }
  | {
      contenido: string;
      igual?: string;
      contiene?: string;
      lineas?: string[];
      regex?: string;               // el contenido completo cumple la expresión (flag 'i', sin 'm': ^ es el inicio del fichero)
      noContiene?: string;
      todasContienen?: string;      // todas las líneas no vacías contienen el texto
    }
  | {
      permisos: string;             // ruta
      modo?: string;                // en octal: '755'
      dueno?: string;
      grupo?: string;
    }
  | {
      usuario: string;
      principal?: string;           // su grupo principal
      grupos?: string[];            // está en todos estos (también vale el principal)
      sinGrupos?: string[];
      casa?: string;
      shell?: string;
      clave?: string;               // su contraseña, sin cifrar
    }
  | { noHayUsuario: string }
  | { hayGrupo: string }
  | { noHayGrupo: string }
  | { proceso: string; vivo: boolean }   // expresión que cumple su orden (como sale en `ps -eF`)
  | { arbolIgual: string; esperado: SeedNode };

export type Validator =
  | { t: 'ran'; patron: string; flags?: string; en?: string; salida?: string }   // `en`: carpeta en la que se está tras la orden; `salida`: expresión que cumple lo que mostró esa orden
  | { t: 'cwd'; ruta: string; ambito?: 'ultimo' }   // 'ultimo': hay que estar ahí ahora; si no, basta con haber pasado
  | { t: 'prompt'; igual: string }
  | { t: 'fs'; asserts: FsAssert[] }
  | {
      t: 'out';
      contiene?: string;
      regex?: string;
      flags?: string;               // flags extra de `regex` ('i'); 'm' va siempre
      noContiene?: string;          // la salida NO contiene el texto
      ambito: 'ultimo' | 'cualquiera';
    }
  | { t: 'all'; items: ItemValidador[] }
  | { t: 'seq'; items: ItemValidador[] }
  | { t: 'nunca'; patron: string; flags?: string }   // ninguna orden escrita cumple la expresión (retos extra)
  | { t: 'script'; ruta: string; casos: CasoScript[] };

/**
 * Parte de un `all` o `seq`. En el primer nivel de un paso, reto, extra o alerta cada parte
 * es un objetivo que ve el alumno y lleva `nombre`. El nombre dice qué se pide, nunca cómo: en los extras
 * y en la alerta roja no hay ayudas, así que solo repite lo que ya dice el enunciado.
 */
export type ItemValidador = Validator & { nombre?: string };

export interface CasoScript {
  args?: string[];
  stdin?: string[];
  fsAdicional?: VfsSeed;
  salidaEsperada: string[];
  modo: 'igual' | 'contiene';
  noContiene?: string[];            // textos que NO deben aparecer en la salida
  efectosFs?: FsAssert[];
}

/** Solución de referencia. Sirve al profesor y a los tests automáticos
 *  (cada reto debe superarse ejecutando exactamente esto sobre su escenario). */
export interface Solucion {
  comandos?: string[];                   // órdenes en la consola, en orden
  ficheros?: { [ruta: string]: string }; // scripts que el alumno escribe con el editor
  respuestas?: string[];                 // respuestas a preguntas; '^C' = pulsar Ctrl+C
}

export interface TutorialStep {
  id: string;
  titulo?: string;                       // nombre corto en la lista de pasos (si falta: comandoSugerido)
  texto: string;
  informativo?: boolean;
  /** Qué acaba de ver el alumno: se muestra al completar el paso, antes del siguiente. */
  explicacion?: string;
  comandoSugerido?: string;
  validador?: Validator;
  solucion?: Solucion;                   // órdenes del paso cuando no basta con comandoSugerido (pruebas)
}

export interface ChallengeDef {
  id: string;
  titulo: string;
  enunciado: string;
  jefe?: boolean;
  /** Primero hay que investigar: se permiten más órdenes sin avance antes de contar un fallo. */
  explorar?: boolean;
  cwd?: string;
  setup?: VfsSeed;
  reloj?: string;                        // fecha y hora del equipo al empezar (`dd/mm/aaaa hh:mm`); si falta, la real
  validador: Validator;
  pista1: string;
  pista2: string;
  solucion: Solucion;                    // [Ampliación]
}

/** Reto extra opcional de una misión: sin pistas ni jefe. Ver `extras.ts`. */
export type ExtraDef = Omit<ChallengeDef, 'jefe' | 'pista1' | 'pista2'>;

export interface MissionDef {
  id: string;
  numero: number;
  titulo: string;
  introduccion: string;
  comandosNuevos: string[];
  baseFs: VfsSeed;
  cwdInicial: string;
  tutorialFs?: VfsSeed;                  // parche sobre baseFs solo para el tutorial
  tutorial: TutorialStep[];
  retos: ChallengeDef[];
}

export const r = String.raw;

/** Tarea de La Prueba (GDD 12.3). Sin pistas ni tutorial. */
export interface TareaPrueba {
  id: string;                            // '1.1' … '5.5'
  nivel: 1 | 2 | 3 | 4 | 5;
  enunciado: string;
  cwd: string;
  setup?: VfsSeed;
  validador: Validator;
  solucion: Solucion;
}
