// El motor contra la captura de un equipo real (Linux Mint 22.3 en español, 31/12/2026): cada orden tiene
// que responder lo mismo. Se comparan texto y código de salida.

import { describe, expect, it } from 'vitest';
import { type Entrada, Interrupcion, type Salida, Shell, Vfs } from '../src/engine';
import capturas from './capturas/m01-m05.json';

type Caso = { fichero?: string; texto?: string; orden?: string; teclas?: string[]; codigo?: number; salida?: string };

/** Lo que cambia de un equipo a otro: fechas, horas, quién está conectado y los ficheros del sistema. */
const PROPIAS = /^(who|cat \/etc\/|more \/etc\/|ls \/$|ls \/home|ls -al \/etc|file \/bin\/ls|man date)/;
const normal = (t: string) =>
  t
    .replace(/(lun|mar|mié|jue|vie|sáb|dom) .*\d\d:\d\d:\d\d \w+/g, 'FECHA')
    .replace(/^([-d][rwxst-]{9}) +\d+ (.* )(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic) +\d+ +[\d:]+ /gm, '$1 $2')
    // `.` y `..` eran otras carpetas en aquel equipo.
    .replace(/^d.* \.\.?\n/gm, '')
    .replace(/^([-d][rwxst-]{9}) (\w+) +(\w+) +(\d+) /gm, '$1 $2 $3 $4 ')
    .replace(/\t/g, '  ')
    .replace(/ +$/gm, '');
const ordenado = (t: string) => t.split('\n').sort().join('\n');

describe('igual que el equipo real', () => {
  for (const [seccion, casos] of Object.entries(capturas as unknown as Record<string, Caso[]>)) {
    it(seccion, async () => {
      const vfs = new Vfs({ etc: { passwd: 'root:x:0:0:root:/root:/bin/bash\n' }, home: { neo: {} }, root: {} });
      const shell = new Shell({ vfs, cwdInicial: '/home/neo' });
      const mal: unknown[] = [];
      for (const c of casos) {
        if (c.fichero) {
          vfs.escribirFichero({ partes: ['home', 'neo', c.fichero] }, c.texto!);
          continue;
        }
        let pantalla = '';
        const salida: Salida = { escribir: (t) => void (pantalla += t), limpiar: () => {} };
        const interrupcion = new Interrupcion();
        const teclas = c.teclas!.join('').split('');
        const teclado: Entrada = {
          leerTecla: async () => teclas.shift() ?? null,
          leerLinea: async () => {
            let l = '';
            for (let t = teclas.shift(); t !== undefined; t = teclas.shift()) {
              if (t === '\n') {
                pantalla += `${l}\n`;
                return l;
              }
              if (t === '\x04') return null;
              l += t;
            }
            return null;
          },
        };
        // En la captura, la línea con varias filas se tecleó entera.
        const [linea, ...resto] = c.orden!.split('\n');
        teclas.unshift(...resto.flatMap((l) => [...`${l}\n`]));
        const r = await shell.ejecutar(linea, { salida, teclado, interrupcion });
        const codigo = await codigoDe(shell);
        if (PROPIAS.test(c.orden!)) continue;
        const f = /^find/.test(c.orden!) ? ordenado : (t: string) => t;
        const obtenido = f(normal(pantalla));
        const real = f(normal(c.salida!));
        if (obtenido !== real || codigo !== c.codigo) mal.push({ orden: c.orden, real, obtenido, codigos: [c.codigo, codigo], errores: r.codigos });
      }
      expect(mal).toEqual([]);
    });
  }
});

async function codigoDe(shell: Shell): Promise<number> {
  let t = '';
  await shell.ejecutar('echo $?', { salida: { escribir: (x) => void (t += x), limpiar: () => {} }, guardarEnHistorial: false });
  return Number(t);
}
