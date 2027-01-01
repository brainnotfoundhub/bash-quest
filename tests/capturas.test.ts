// El motor contra la captura de un equipo real (Linux Mint 22.3 en español, 31/12/2026): cada orden tiene
// que responder lo mismo. Se comparan texto y código de salida.

import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { type Entrada, Interrupcion, type Salida, Shell, Vfs } from '../src/engine';
import { cifrar } from '../src/engine/cuentas';
import { SISTEMA } from '../src/content/missions/sistema';
import unas from './capturas/m01-m05.json';
import otras from './capturas/m06-m18.json';

const capturas = { ...unas, ...otras };
/** Las cuentas de aquel equipo. */
const CUENTAS = {
  passwd: 'root:x:0:0:root:/root:/bin/bash\nmurci:x:1000:1000:murci:/home/murci:/bin/bash\nneo:x:1001:1001:,,,:/home/neo:/bin/bash\n',
  group: 'root:x:0:\nsudo:x:27:neo\nshadow:x:42:\nusers:x:100:murci\nmurci:x:1000:\nneo:x:1001:\n',
  shadow: `root:*:20461:0:99999:7:::\nmurci:!:20461:0:99999:7:::\nneo:${cifrar('conejo-blanco', 'LQp8rVrKHtJE5tFMjSh3h1')}:20461:0:99999:7:::\n`,
  gshadow: 'root:*::\nsudo:*::neo\nshadow:*::\nusers:x::murci\nmurci:!::\nneo:!::\n',
  hostname: 'nave\n',
  hosts: '127.0.0.1 localhost\n127.0.1.1 nave\n',
};

// Con el reloj del día de la captura: `cal` y el cambio de contraseña de /etc/shadow dependen de la fecha.
beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 31, 12) });
});
afterAll(() => {
  vi.useRealTimers();
});

type Caso = { fichero?: string; texto?: string; orden?: string; teclas?: string[]; codigo?: number; salida?: string };

/** Lo que cambia de un equipo a otro: fechas, horas, quién está conectado y los ficheros del sistema. */
const PROPIAS = /^(sleep 1 &|echo \$(\$|PATH)|apt-get$|sudo shutdown|tar -tvf|top|df|uname -a|ip |ifconfig$|netstat|whois|ping -c 2 google|logname|sudo apt-get|ps (-a|-x|-u (neo|root)|-e)|who|cat \/etc\/|more \/etc\/|ls \/$|ls \/home|ls -al \/etc|ls -l \/etc\/passwd|file \/bin\/ls|man date)/;
const normal = (t: string) =>
  t
    // Cada apartado se capturó en su carpeta.
    .replace(/\/m\d\d-[a-z-]+/g, '')
    .replace(/\$y\$\S+?:\d+/g, 'CLAVE')
    .replace(/(lun|mar|mié|jue|vie|sáb|dom) .*\d\d:\d\d:\d\d \w+/g, 'FECHA')
    .replace(/^([-d][rwxst-]{9}) +\d+ (.* )(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic) +\d+ +[\d:]+ /gm, '$1 $2')
    // `.` y `..` eran otras carpetas en aquel equipo.
    .replace(/^d.* \.\.?\n/gm, '')
    .replace(/^([-d][rwxst-]{9}) (\w+) +(\w+) +(\d+) /gm, '$1 $2 $3 $4 ')
    .replace(/^ *\d+ pts\/\d /gm, 'PID ')
    .replace(/^(\d) ([RS]) .* (\w+)$/gm, '$1 $2 $3')
    .replace(/^(\[\d\]) \d+$/gm, '$1 PID')
    .replace(/time[= ][\d.]+ ?ms|= [\d./]+ ms|( +[\d.]+ ms){3}/g, 'TIEMPO')
    .replace(/(Leyendo[^.%]*\.\.\. \d+%)+/g, '')
    .replace(/\d+ copia/g, 'copia')
    .replace(/\t/g, '  ')
    .replace(/[ \r]+$/gm, '');
const ordenado = (t: string) => t.split('\n').sort().join('\n');

describe('igual que el equipo real', () => {
  for (const [seccion, casos] of Object.entries(capturas as unknown as Record<string, Caso[]>)) {
    it(seccion, async () => {
      const vfs = new Vfs({ bin: SISTEMA.bin, etc: CUENTAS, home: { neo: {}, murci: {} }, root: {}, run: seccion === 'm06-identidades' ? {} : { sudo: { ts: { neo: '' } } }, tmp: {} });
      const shell = new Shell({ vfs, cwdInicial: '/home/neo', esperar: async (ms) => esperado(ms) });
      let esperado = (_ms: number) => {};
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
        // Quien pulsó Ctrl+C esperó un poco antes.
        let pasado = 0;
        esperado = (ms) => {
          pasado += ms;
          if (teclas[0] === '\x03' && pasado > 2500) {
            teclas.shift();
            interrupcion.pedir();
          }
        };
        const cortar = () => {
          interrupcion.pedir();
          return null;
        };
        const teclado: Entrada = {
          leerTecla: async () => {
            const t = teclas.shift();
            return t === '\x03' ? cortar() : (t ?? null);
          },
          leerLinea: async (oculta) => {
            let l = '';
            for (let t = teclas.shift(); t !== undefined; t = teclas.shift()) {
              if (t === '\n') {
                pantalla += oculta ? '\n' : `${l}\n`;
                return l;
              }
              if (t === '\x04') return null;
              if (t === '\x03') return cortar();
              l += t;
            }
            return null;
          },
        };
        // En la captura, la línea con varias filas se tecleó entera.
        const [linea, ...resto] = c.orden!.split('\n');
        teclas.unshift(...resto.flatMap((l) => [...`${l}\n`]));
        const r = await shell.ejecutar(linea, { salida, teclado, interrupcion });
        // Si la orden abre otro bash, lo que se tecleó después va para él.
        while (shell.foto().length > 1 && teclas.length) {
          pantalla += shell.textoPrompt();
          const l = (await teclado.leerLinea()) ?? 'exit';
          const s = await shell.ejecutar(l, { salida, teclado, interrupcion });
          r.codigos.push(...s.codigos);
        }
        const codigo = shell.foto()[0].codigo;
        if (PROPIAS.test(c.orden!)) continue;
        const f = /^(find|tar|rm -r datos)/.test(c.orden!) ? ordenado : (t: string) => t;
        const obtenido = f(normal(pantalla));
        const real = f(normal(c.salida!));
        if (obtenido !== real || codigo !== c.codigo) mal.push({ orden: c.orden, real, obtenido, codigos: [c.codigo, codigo], errores: r.codigos });
      }
      expect(mal).toEqual([]);
    });
  }
});
