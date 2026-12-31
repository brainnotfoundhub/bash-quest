// Entrada y salida de la consola. La pantalla (src/ui/terminal) implementa `Salida` y `Entrada`;
// en las pruebas, `SalidaCapturada` guarda todo en memoria.

/** `aula`: avisos del simulador, que se distinguen de los mensajes auténticos del sistema. */
export type Flujo = 'stdout' | 'stderr' | 'aula';

/** Destino final de lo que se ve en pantalla. El texto usa `\n` como salto de línea. */
export interface Salida {
  /**
   * `pintado`: lo que se manda a la pantalla si no es igual que `texto` (colores, avisos del paginador que
   * luego se borran). `texto` es lo que cuenta para validar el reto.
   */
  escribir(texto: string, flujo: Flujo, pintado?: string): void;
  limpiar(): void;
}

/** Teclado del alumno, para las órdenes que preguntan. `null`: Ctrl+C o, si no hay interrupción, Ctrl+D. */
export interface Entrada {
  /** `oculta`: no se ve lo que se escribe (contraseñas). */
  leerLinea(oculta?: boolean): Promise<string | null>;
  leerTecla(): Promise<string | null>;
  /** Abandona la lectura pendiente, que devuelve `null`. */
  cancelar?(): void;
}

export class SalidaCapturada implements Salida {
  texto = '';
  stdout = '';
  stderr = '';
  aula = '';

  escribir(texto: string, flujo: Flujo): void {
    this.texto += texto;
    this[flujo] += texto;
  }

  limpiar(): void {
    this.texto = '';
  }
}

/** Ctrl+C. La pantalla llama a `pedir()` y la lectura de teclado pendiente devuelve `null`. */
export class Interrupcion {
  private pedida = false;
  pedir(): void {
    this.pedida = true;
  }
  get pendiente(): boolean {
    return this.pedida;
  }
  atender(): void {
    this.pedida = false;
  }
}

/** Ventana del editor de texto. La pone la pantalla. */
export interface Editor {
  /** Abre el editor y resuelve al cerrarlo. */
  abrir(datos: {
    /** Ruta completa. */
    ruta: string;
    nombre: string;
    contenido: string;
    /** Lo que dice el editor al abrirse: «Archivo nuevo», «3 líneas leídas»… */
    aviso: string;
    /** Guarda, si se quiere con otro nombre. Devuelve el error o `null`. */
    guardar(texto: string, otro?: string): string | null;
  }): Promise<void>;
}
