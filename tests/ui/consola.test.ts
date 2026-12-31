// oxlint-disable no-control-regex
// La consola web sin navegador: un terminal falso que guarda lo que se escribe.

import { describe, expect, it } from 'vitest';
import type { Terminal } from '@xterm/xterm';
import { AVISO_SIN_MOTOR, Shell, Vfs } from '../../src/engine';
import { Consola, type OrdenEjecutada } from '../../src/ui/terminal/consola';
import { EditorLinea } from '../../src/ui/terminal/editorLinea';

function montar() {
  let pantalla = '';
  const term = {
    cols: 80,
    rows: 25,
    write: (s: string) => void (pantalla += s),
    reset: () => void (pantalla = ''),
    clear: () => {},
  } as unknown as Terminal;
  const vfs = new Vfs({ home: { alumno: {} } });
  const shell = new Shell({ vfs, cwdInicial: '/home/alumno' });
  const ordenes: OrdenEjecutada[] = [];
  const consola = new Consola(term, shell, { editor: { abrir: async () => {} }, alEjecutar: (o) => void ordenes.push(o) });
  consola.iniciar(shell);
  /** Texto visible aproximado: sin secuencias de escape. */
  const texto = () => pantalla.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').replace(/\r/g, '');
  const esperar = () => new Promise((r) => setTimeout(r, 0));
  return { consola, ordenes, texto, esperar };
}

describe('consola web', () => {
  it('ejecuta la orden y vuelve a mostrar el prompt, sin líneas de más', async () => {
    const c = montar();
    c.consola.recibir('hola\r');
    await c.esperar();
    // La línea se redibuja en cada tecla: se mira lo que sale tras Enter.
    expect(c.texto().endsWith(`hola\n${AVISO_SIN_MOTOR}\nalumno@aula:~$ `)).toBe(true);
    expect(c.ordenes.map((o) => o.linea)).toEqual(['hola']);
  });

  it('Ctrl+C abandona la línea', () => {
    const c = montar();
    c.consola.recibir('hola');
    c.consola.recibir('\x03');
    expect(c.texto().endsWith('hola^C\nalumno@aula:~$ ')).toBe(true);
    expect(c.ordenes).toEqual([]);
  });

  it('historial con flechas', async () => {
    const c = montar();
    c.consola.recibir('hola\r');
    await c.esperar();
    c.consola.recibir('\x1b[A\r');
    await c.esperar();
    expect(c.ordenes.map((o) => o.linea)).toEqual(['hola', 'hola']);
  });
});

describe('edición de línea', () => {
  it('inserta en medio y mueve el cursor entre filas', () => {
    const e = new EditorLinea(10, 8);
    e.insertar('abcd');
    e.izquierda();
    e.izquierda();
    expect(e.insertar('X')).toContain('abXcd');
    expect(e.texto).toBe('abXcd');
    expect(e.cursor).toBe(3);
    // 8 + 3 = columna 11: fila 1, columna 1
    expect(e.columnaFinal()).toBe(3);
    expect(e.inicio()).toMatch(/\x1b\[1A\r/);
  });
});
