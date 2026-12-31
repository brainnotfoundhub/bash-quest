// Paginadores: `more` (texto que avanza) y el de `man` (pantalla completa, como `less`).

import { lineasDe } from '../orden';
import type { Ctx } from './comun';

const INVERSO = '\x1b[7m';
const NORMAL = '\x1b[27m';
const BORRAR_FILA = '\r\x1b[K';

/** Filas de pantalla que ocupa una línea. */
const alto = (l: string, ancho: number) => Math.max(1, Math.ceil([...l].length / ancho));

/** `more`: espacio pasa de página, Intro avanza una línea y `q` sale. */
export async function more(c: Ctx, texto: string): Promise<void> {
  const lineas = lineasDe(texto);
  if (!c.aPantalla || !c.teclado) return c.escribir(texto);
  const total = texto.length || 1;
  let i = 0;
  let visto = 0;
  const pasar = (filas: number) => {
    let quedan = filas;
    while (i < lineas.length && quedan > 0) {
      quedan -= alto(lineas[i], c.ancho);
      visto += lineas[i].length + 1;
      c.escribir(`${lineas[i++]}\n`);
    }
  };
  pasar(c.alto - 1);
  while (i < lineas.length) {
    c.escribir('', `${INVERSO}--Más--(${Math.min(99, Math.floor((visto * 100) / total))}%)${NORMAL}`);
    const t = await c.teclado.leerTecla();
    c.escribir('', BORRAR_FILA);
    if (t === null || t === 'q' || t === 'Q') return;
    if (t === ' ' || t === 'f') pasar(c.alto - 1);
    else if (t === '\r' || t === '\n' || t === '\x1b[B') pasar(1);
  }
}

/** `man`: flechas, espacio, `b` y `q`. Al salir vuelve la pantalla que había. */
export async function manual(c: Ctx, titulo: string, texto: string): Promise<void> {
  const lineas = lineasDe(texto);
  if (!c.aPantalla || !c.teclado) return c.escribir(texto);
  const filas = Math.max(1, c.alto - 1);
  const ultima = Math.max(0, lineas.length - filas);
  let pos = 0;
  const pagina = () => `${lineas.slice(pos, pos + filas).join('\n')}\n`;
  const dibujo = () => {
    const vacias = '~\n'.repeat(Math.max(0, filas - lineas.length));
    const donde = `line ${pos + 1}${pos >= ultima ? ' (END)' : ''}`;
    return `\x1b[2J\x1b[H${pagina()}${vacias}${INVERSO} Manual page ${titulo} ${donde} (press h for help or q to quit)${NORMAL}`;
  };
  c.escribir(pagina(), `\x1b[?1049h${dibujo()}`);
  for (;;) {
    const t = await c.teclado.leerTecla();
    if (t === null || t === 'q' || t === 'Q') break;
    if (t === ' ' || t === 'f' || t === '\x1b[6~') pos += filas;
    else if (t === 'b' || t === '\x1b[5~') pos -= filas;
    else if (t === '\r' || t === 'j' || t === '\x1b[B') pos++;
    else if (t === 'k' || t === '\x1b[A') pos--;
    else if (t === 'g' || t === '\x1b[H') pos = 0;
    else if (t === 'G' || t === '\x1b[F') pos = ultima;
    else continue;
    pos = Math.min(ultima, Math.max(0, pos));
    c.escribir('', dibujo());
  }
  c.escribir('', '\x1b[?1049l');
}
