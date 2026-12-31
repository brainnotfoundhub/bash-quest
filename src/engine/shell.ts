// Shell PROVISIONAL: guarda el estado que usan las pantallas (carpeta actual, historial, prompt), pero
// todavía no ejecuta ninguna orden. Lo sustituye el motor de Linux, que debe conservar esta interfaz.

import type { CodigoError } from './errores';
import { Historial } from './historial';
import type { Editor, Entrada, Interrupcion, Salida } from './io';
import { POLITICA_LIBRE, type Politica } from './politica';
import { type RutaAbs, formatearRuta, resolverRuta, rutaAbsoluta } from './rutas';
import type { Reloj, Vfs } from './vfs';

/** Algo que pasó durante una línea y que interesa al juego (logros). */
export type HechoLinea = { t: 'script'; ruta: string } | { t: 'interrupcion' };

export interface OpcionesShell {
  vfs: Vfs;
  /** Carpeta inicial. Debe existir. */
  cwdInicial: string;
  politica?: Politica;
  /** Espera simulada. Las pruebas pasan una que no espera. */
  esperar?: (ms: number) => Promise<void>;
  /** Máximo de líneas que ejecuta un script antes de pararlo (bucles infinitos). */
  maxPasosScript?: number;
}

export interface ResultadoLinea {
  /** Errores de la línea, para el tutor y para contar fallos. Vacío si fue bien. */
  codigos: CodigoError[];
  /** La línea pidió limpiar la pantalla. */
  limpiar: boolean;
  /** La línea pidió cerrar el terminal. */
  salir: boolean;
  hechos: HechoLinea[];
}

export interface OpcionesEjecucion {
  salida: Salida;
  teclado?: Entrada;
  interrupcion?: Interrupcion;
  editor?: Editor;
  /** Filas visibles del terminal. */
  altoTerminal?: number;
  /** Por defecto, sí. */
  guardarEnHistorial?: boolean;
}

export const AVISO_SIN_MOTOR = '[Aula] El terminal de Linux está en construcción: todavía no ejecuta órdenes.';

const CASA = '/home/alumno';

export class Shell {
  readonly vfs: Vfs;
  readonly reloj: Reloj;
  readonly historial = new Historial();
  readonly politica: Politica;
  private cwd: RutaAbs;

  constructor(opciones: OpcionesShell) {
    this.vfs = opciones.vfs;
    this.reloj = opciones.vfs.reloj;
    this.politica = opciones.politica ?? POLITICA_LIBRE;
    this.cwd = rutaAbsoluta(opciones.cwdInicial);
    if (!this.vfs.esCarpeta(this.cwd)) throw new Error(`La carpeta inicial no existe: ${opciones.cwdInicial}`);
  }

  rutaActual(): RutaAbs {
    return this.cwd;
  }

  resolver(texto: string): RutaAbs {
    return resolverRuta(texto, this.cwd);
  }

  textoPrompt(): string {
    const ruta = formatearRuta(this.cwd);
    const corta = ruta === CASA || ruta.startsWith(`${CASA}/`) ? `~${ruta.slice(CASA.length)}` : ruta;
    return `alumno@aula:${corta}$ `;
  }

  async ejecutar(linea: string, opciones: OpcionesEjecucion): Promise<ResultadoLinea> {
    const r: ResultadoLinea = { codigos: [], limpiar: false, salir: false, hechos: [] };
    if (linea.trim() === '') return r;
    if (opciones.guardarEnHistorial !== false) this.historial.agregar(linea);
    opciones.salida.escribir(`${AVISO_SIN_MOTOR}\n`, 'aula');
    r.codigos.push('NO_IMPLEMENTADO');
    return r;
  }
}
