// Une xterm.js con el motor: edición de línea, historial, Ctrl+C, lecturas del teclado que piden las
// órdenes, la salida en pantalla y el autocompletado con Tab.

import type { Terminal } from '@xterm/xterm';
import {
  type Editor,
  type Entrada,
  type Flujo,
  Interrupcion,
  type ResultadoLinea,
  type Salida,
  type Shell,
} from '../../engine';
import { EditorLinea } from './editorLinea';

export interface OrdenEjecutada {
  linea: string;
  resultado: ResultadoLinea;
  /** Todo lo que salió en pantalla con la orden. */
  salida: string;
}

export interface OpcionesConsola {
  editor: Editor;
  /** Se llama tras cada orden, antes de mostrar el prompt (validación del reto). */
  alEjecutar?: (orden: OrdenEjecutada) => void | Promise<void>;
  /**
   * Orden de salir escrita en el prompt: cierra la pantalla (misión, Laboratorio…). Se llama después de
   * `alEjecutar`, con el avance ya guardado. Devuelve `'cerrada'` si la pantalla se cierra,
   * `'sigue'` si se queda (p. ej. la Prueba pide confirmación) y `'sin-salida'` si la pantalla no
   * sabe salir: entonces el terminal sigue abierto con un aviso.
   */
  alSalir?: () => 'cerrada' | 'sigue' | 'sin-salida' | { aviso: string };
}

type Modo = 'ocupado' | 'comando' | 'linea' | 'tecla';

const AMARILLO = '\x1b[33m';
const NORMAL = '\x1b[0m';
/** Teclas: secuencias de escape completas o un carácter. */
// oxlint-disable-next-line no-control-regex
const TECLAS = /\x1b\[[0-9;]*[~A-Za-z]|\x1bO[A-Za-z]|\x1b|[\s\S]/g;

export class Consola {
  private term: Terminal;
  private shell: Shell;
  private opciones: OpcionesConsola;
  private modo: Modo = 'ocupado';
  private cola: string[] = [];
  private procesando = false;
  private ed: EditorLinea;
  private resolverLectura: ((v: string | null) => void) | null = null;
  private interrupcion = new Interrupcion();
  private col = 0;
  /** La tecla anterior fue Tab: la segunda seguida enseña las posibilidades. */
  private tabAntes = false;
  /** Contraseña: se lee sin enseñar nada, ni asteriscos. */
  private oculta = false;
  /** Cambia con cada escenario nuevo: las órdenes de un escenario anterior ya no pintan. */
  private generacion = 0;

  constructor(term: Terminal, shell: Shell, opciones: OpcionesConsola) {
    this.term = term;
    this.shell = shell;
    this.opciones = opciones;
    this.ed = new EditorLinea(term.cols, 0);
  }

  get shellActual(): Shell {
    return this.shell;
  }

  setOpciones(opciones: OpcionesConsola): void {
    this.opciones = opciones;
  }

  /** Empieza (o vuelve a empezar con otro escenario): pantalla limpia y prompt. */
  iniciar(shell: Shell = this.shell): void {
    this.generacion++;
    this.shell = shell;
    this.cola = [];
    // Una lectura pendiente del escenario anterior termina sin respuesta.
    const pendiente = this.resolverLectura;
    this.resolverLectura = null;
    if (pendiente) {
      this.interrupcion.pedir();
      pendiente(null);
    }
    this.term.reset();
    // xterm escribe en diferido: si queda salida pendiente de la última orden, se borra también.
    this.term.write('\x1b[0m\x1b[2J\x1b[3J\x1b[H');
    this.col = 0;
    this.mostrarPrompt();
  }

  /** Datos de xterm (`term.onData`): una o varias teclas. */
  recibir(datos: string): void {
    if (datos === '\x03') return this.ctrlC();
    // Si llegan varias líneas juntas, cada salto es un Enter.
    for (const t of datos.replace(/\r\n|\n/g, '\r').match(TECLAS) ?? []) this.cola.push(t);
    void this.procesar();
  }

  /** Ctrl+C: interrumpe (GDD 7.2). */
  private ctrlC(): void {
    this.cola = [];
    if (this.modo === 'comando') {
      this.escribirCrudo(this.ed.alFinal() + '^C\r\n');
      this.col = 0;
      this.mostrarPrompt();
      return;
    }
    this.interrupcion.pedir();
    if (this.modo === 'linea' || this.modo === 'tecla') {
      if (this.modo === 'linea' && !this.oculta) this.escribirCrudo(this.ed.alFinal());
      this.terminarLectura(null);
    }
  }

  private async procesar(): Promise<void> {
    if (this.procesando) return;
    this.procesando = true;
    try {
      while (this.cola.length > 0 && this.modo !== 'ocupado') this.tecla(this.cola.shift()!);
    } finally {
      this.procesando = false;
    }
  }

  private tecla(t: string): void {
    if (this.modo === 'tecla') {
      this.terminarLectura(t);
      return;
    }
    const enComando = this.modo === 'comando';
    if (!enComando && this.oculta) return this.teclaOculta(t);
    const segundoTab = this.tabAntes;
    this.tabAntes = t === '\t';
    switch (t) {
      case '\r':
        return enComando ? this.enter() : this.finLinea();
      case '\t':
        return enComando ? this.tab(segundoTab) : this.escribirCrudo(this.ed.insertar(t));
      case '\x04':
        // Ctrl+D en una línea vacía: «no hay más que leer». En el prompt no se usa, para no salir sin querer.
        if (!enComando && this.ed.texto === '') this.terminarLectura(null);
        return;
      case '\x7f':
      case '\b':
        return this.escribirCrudo(this.ed.borrarAtras());
      case '\x1b[3~':
        return this.escribirCrudo(this.ed.suprimir());
      case '\x1b[D':
        return this.escribirCrudo(this.ed.izquierda());
      case '\x1b[C':
        return this.escribirCrudo(this.ed.derecha());
      case '\x1b[H':
      case '\x1b[1~':
      case '\x1bOH':
        return this.escribirCrudo(this.ed.inicio());
      case '\x1b[F':
      case '\x1b[4~':
      case '\x1bOF':
        return this.escribirCrudo(this.ed.fin());
      case '\x1b[A':
        if (enComando) {
          const h = this.shell.historial.anterior();
          if (h !== null) this.escribirCrudo(this.ed.poner(h));
        }
        return;
      case '\x1b[B':
        if (enComando) {
          const h = this.shell.historial.siguiente();
          if (h !== null) this.escribirCrudo(this.ed.poner(h));
        }
        return;
    }
    if (t.startsWith('\x1b') || t < ' ') return; // otras teclas de control: nada
    this.escribirCrudo(this.ed.insertar(t));
  }

  private teclaOculta(t: string): void {
    if (t === '\r') {
      this.escribirCrudo('\r\n');
      this.col = 0;
      this.terminarLectura(this.ed.texto);
    } else if (t === '\x04' && this.ed.texto === '') this.terminarLectura(null);
    else if (t === '\x7f' || t === '\b') this.ed.borrarAtras();
    else if (t >= ' ') this.ed.insertar(t);
  }

  private tab(segundo: boolean): void {
    const { anadir, opciones } = this.shell.completar(this.ed.texto.slice(0, this.ed.cursor));
    if (anadir) return this.escribirCrudo(this.ed.insertar(anadir));
    if (!segundo || opciones.length < 2) return;
    const { texto, cursor } = this.ed;
    const ancho = Math.max(...opciones.map((o) => o.length)) + 2;
    const columnas = Math.max(1, Math.floor(this.term.cols / ancho));
    const filas = Math.ceil(opciones.length / columnas);
    const lista = Array.from({ length: filas }, (_, f) => opciones.filter((_o, i) => i % filas === f).map((o) => o.padEnd(ancho)).join('')).join('\r\n');
    this.escribirCrudo(`${this.ed.alFinal()}\r\n${lista}\r\n`);
    this.col = 0;
    this.escribir(this.shell.textoPrompt(), 'stdout');
    this.ed = new EditorLinea(this.term.cols, this.col);
    this.escribirCrudo(this.ed.poner(texto));
    while (this.ed.cursor > cursor) this.escribirCrudo(this.ed.izquierda());
  }

  private enter(): void {
    const linea = this.ed.texto;
    this.escribirCrudo(this.ed.alFinal() + '\r\n');
    this.col = 0;
    if (linea.trim() === '') {
      this.mostrarPrompt();
      return;
    }
    this.modo = 'ocupado';
    void this.ejecutar(linea);
  }

  private finLinea(): void {
    const texto = this.ed.texto;
    this.escribirCrudo(this.ed.alFinal() + '\r\n');
    this.col = 0;
    this.terminarLectura(texto);
  }

  private terminarLectura(valor: string | null): void {
    const r = this.resolverLectura;
    this.resolverLectura = null;
    this.modo = 'ocupado';
    r?.(valor);
  }

  private async ejecutar(linea: string): Promise<void> {
    const generacion = this.generacion;
    let texto = '';
    const salida: Salida = {
      escribir: (t, flujo, pintado) => {
        if (generacion !== this.generacion) return;
        texto += t;
        this.escribir(t, flujo, pintado);
      },
      limpiar: () => {
        if (generacion === this.generacion) this.limpiar();
      },
    };
    let resultado: ResultadoLinea;
    try {
      resultado = await this.shell.ejecutar(linea, {
        salida,
        teclado: this.entrada,
        interrupcion: this.interrupcion,
        editor: this.opciones.editor,
        altoTerminal: this.term.rows,
        anchoTerminal: this.term.cols,
      });
    } catch (e) {
      console.error(e);
      salida.escribir('[Aula] Error interno del simulador. Avisa al profesor.\n', 'aula');
      resultado = { codigos: [], salir: false, hechos: [] };
    }
    if (generacion !== this.generacion) return;
    // Cerrar el terminal desde un script no saca al alumno de la misión: solo acaba el script.
    const desdeScript = resultado.hechos.some((h) => h.t === 'script');
    await this.opciones.alEjecutar?.({ linea, resultado, salida: texto });
    // Se cierra aunque la orden haya cambiado de escenario (p. ej. el último paso del tutorial).
    const r = resultado.salir && !desdeScript ? (this.opciones.alSalir?.() ?? 'sin-salida') : null;
    if (r === 'cerrada' || generacion !== this.generacion) return;
    if (r) {
      if (typeof r === 'object') salida.escribir(`${r.aviso}\n`, 'aula');
      if (r === 'sin-salida') salida.escribir('[Aula] Aquí el terminal sigue abierto.\n', 'aula');
    }
    this.mostrarPrompt();
  }

  /** Teclado para las órdenes que preguntan. */
  private entrada: Entrada = {
    leerLinea: (oculta = false) =>
      new Promise((resolver) => {
        if (this.interrupcion.pendiente) return resolver(null);
        this.oculta = oculta;
        this.resolverLectura = resolver;
        this.ed = new EditorLinea(this.term.cols, this.col);
        this.modo = 'linea';
        void this.procesar();
      }),
    leerTecla: () =>
      new Promise((resolver) => {
        if (this.interrupcion.pendiente) return resolver(null);
        this.resolverLectura = resolver;
        this.modo = 'tecla';
        void this.procesar();
      }),
    cancelar: () => {
      const pendiente = this.resolverLectura;
      if (!pendiente) return;
      this.resolverLectura = null;
      this.modo = 'ocupado';
      pendiente(null);
    },
  };

  private mostrarPrompt(): void {
    this.escribir(this.shell.textoPrompt(), 'stdout');
    this.ed = new EditorLinea(this.term.cols, this.col);
    this.interrupcion.atender();
    this.modo = 'comando';
    void this.procesar();
  }

  /** Texto del motor (`\n`) a la pantalla. Los avisos [Aula] van en otro color (GDD 6.5). */
  private escribir(t: string, flujo: Flujo, pintado = t): void {
    if (t) {
      const fin = t.lastIndexOf('\n');
      this.col = fin >= 0 ? (t.length - fin - 1) % this.term.cols : (this.col + t.length) % this.term.cols;
    }
    const crudo = pintado.replace(/\n/g, '\r\n');
    this.term.write(flujo === 'aula' ? AMARILLO + crudo + NORMAL : crudo);
  }

  private escribirCrudo(s: string): void {
    if (s) this.term.write(s);
  }

  limpiar(): void {
    this.term.clear();
    this.term.write('\x1b[2J\x1b[H');
    this.col = 0;
  }
}
