// oxlint-disable no-control-regex
// La consola web sin navegador: un terminal falso que guarda lo que se escribe.

import { describe, expect, it } from 'vitest';
import type { Terminal } from '@xterm/xterm';
import { type SemillaVfs, Shell, Vfs } from '../../src/engine';
import { Consola, type OrdenEjecutada } from '../../src/ui/terminal/consola';
import { EditorLinea } from '../../src/ui/terminal/editorLinea';

function montar(casa: SemillaVfs = {}) {
  let pantalla = '';
  const term = {
    cols: 80,
    rows: 25,
    write: (s: string) => void (pantalla += s),
    reset: () => void (pantalla = ''),
    clear: () => {},
  } as unknown as Terminal;
  const vfs = new Vfs({ home: { neo: casa } });
  const shell = new Shell({ vfs, cwdInicial: '/home/neo' });
  const ordenes: OrdenEjecutada[] = [];
  const consola = new Consola(term, shell, { editor: { abrir: async () => {} }, alEjecutar: (o) => void ordenes.push(o) });
  consola.iniciar(shell);
  /** Texto visible aproximado: sin secuencias de escape. */
  const texto = () => pantalla.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').replace(/\r/g, '');
  const esperar = () => new Promise((r) => setTimeout(r, 0));
  return { consola, ordenes, texto, crudo: () => pantalla, esperar };
}

describe('consola web', () => {
  it('ejecuta la orden y vuelve a mostrar el prompt, sin líneas de más', async () => {
    const c = montar();
    c.consola.recibir('ls -d .\r');
    await c.esperar();
    // La línea se redibuja en cada tecla: se mira lo que sale tras Enter.
    expect(c.texto().endsWith(`ls -d .\n.\nneo@nave:~$ `)).toBe(true);
    expect(c.ordenes.map((o) => o.linea)).toEqual(['ls -d .']);
  });

  it('Ctrl+C abandona la línea', () => {
    const c = montar();
    c.consola.recibir('hola');
    c.consola.recibir('\x03');
    expect(c.texto().endsWith('hola^C\nneo@nave:~$ ')).toBe(true);
    expect(c.ordenes).toEqual([]);
  });

  it('Tab completa y, con dos, enseña las posibilidades', async () => {
    const c = montar({ Nave: {}, 'nota uno.txt': 'a', 'nota dos.txt': 'b' });
    c.consola.recibir('cat n\t');
    expect(c.texto().endsWith('cat nota\\ ')).toBe(true);
    c.consola.recibir('\t');
    expect(c.texto().endsWith('nota dos.txt  nota uno.txt  \nneo@nave:~$ cat nota\\ ')).toBe(true);
    c.consola.recibir('d\t\r');
    await c.esperar();
    expect(c.ordenes.map((o) => [o.linea, o.salida])).toEqual([['cat nota\\ dos.txt ', 'b']]);
  });

  it('Ctrl+D termina lo que se escribe en `cat >`', async () => {
    const c = montar();
    c.consola.recibir('cat > f\r');
    await c.esperar();
    c.consola.recibir('uno\r');
    await c.esperar();
    c.consola.recibir('\x04');
    await c.esperar();
    c.consola.recibir('cat f\r');
    await c.esperar();
    expect(c.ordenes[1]?.salida).toBe('uno\n');
  });

  it('los colores se ven, pero no cuentan en la salida', async () => {
    const c = montar({ Nave: {} });
    c.consola.recibir('ls\r');
    await c.esperar();
    expect(c.ordenes[0].salida).toBe('Nave\n');
    expect(c.crudo()).toContain('\x1b[1;34mNave');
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
