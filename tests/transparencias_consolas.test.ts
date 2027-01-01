// Las consolas de las transparencias responden lo mismo que el motor, y todas sus órdenes existen.

import { describe, expect, it } from 'vitest';
import { MISIONES } from '../src/content/missions';
import { type Bloque, TRANSPARENCIAS } from '../src/content/transparencias';
import { SalidaCapturada, type Shell, rutaAbsoluta } from '../src/engine';
import { crearEscenario } from '../src/game/escenario';
import { lineasConsola } from '../src/game/transparencias';

const consolas = (b: Bloque): string[][] => (b.t === 'consola' ? [b.lineas] : b.t === 'dos' ? [...consolas(b.izq), ...consolas(b.der)] : b.t === 'rotulo' ? consolas(b.bloque) : []);

type Script = Extract<Bloque, { t: 'script' }>;
const scripts = (b: Bloque): Script[] => (b.t === 'script' ? [b] : b.t === 'dos' ? [...scripts(b.izq), ...scripts(b.der)] : b.t === 'rotulo' ? scripts(b.bloque) : []);

async function decir(shell: Shell, orden: string): Promise<string[]> {
  const salida: SalidaCapturada = new SalidaCapturada();
  await shell.ejecutar(orden, { salida });
  return salida.texto.replace(/\n$/, '').split('\n').map((l) => l.trimEnd());
}

/** `…` es un corte: vale por cualquier cosa. */
const cumple = (real: string[], escrito: string[]) => {
  const re = escrito.join('\n').split('…').map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s\\S]*');
  return new RegExp(`^${re}$`).test(real.join('\n'));
};

describe('transparencias', () => {
  for (const t of TRANSPARENCIAS) {
    it(`misión ${t.mision}: las consolas dicen la verdad`, async () => {
      const m = MISIONES[t.mision - 1];
      for (const d of t.diapos) {
        const shell = crearEscenario(m, null, async () => {});
        for (const x of d.cuerpo.flatMap(scripts)) shell.vfs.escribirFichero(rutaAbsoluta(`${m.cwdInicial}/${x.nombre}`), `${x.lineas.join('\n')}\n`);
        for (const o of d.antes ?? []) await decir(shell, o);
        for (const lineas of d.cuerpo.flatMap(consolas)) {
          const l = lineasConsola(lineas);
          for (let i = 0; i < l.length; ) {
            const x = l[i++];
            if (!('orden' in x)) throw new Error(`${d.titulo}: la consola no empieza por una orden`);
            if (x.prompt !== '$ ') expect(x.prompt, d.titulo).toBe(shell.textoPrompt());
            const escrito: string[] = [];
            while (i < l.length && !('orden' in l[i])) escrito.push((l[i++] as { salida: string }).salida);
            const real = await decir(shell, x.orden);
            expect(cumple(real, escrito.length ? escrito : ['']), `${d.titulo}: ${x.orden}\n${real.join('\n')}`).toBe(true);
          }
        }
      }
    });
  }

  it('la lista de órdenes y el repaso son los de la misión', () => {
    for (const t of TRANSPARENCIAS) {
      expect(Object.keys(t.ordenes), String(t.mision)).toEqual(MISIONES[t.mision - 1].comandosNuevos);
      expect(t.repaso.length).toBeGreaterThan(3);
    }
  });
});
