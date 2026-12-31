// Las dos webs comparten dominio y, por tanto, el almacenamiento del navegador: aquí no puede quedar
// ninguna clave, canal, ruta ni nombre de CMD Quest. Tampoco el nombre visible fuera de marca.ts.

import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { APP_NAME, ID_APP } from '../src/marca';

const raiz = new URL('../', import.meta.url);
const ficheros = [
  ...readdirSync(new URL('src/', raiz), { recursive: true, encoding: 'utf8' }).filter((f) => /\.(tsx?|css)$/.test(f)).map((f) => `src/${f}`),
  'index.html',
  'package.json',
  'vite.config.ts',
  '.github/workflows/deploy.yml',
  'firebase/firestore.rules',
].map((f) => [f, readFileSync(new URL(f, raiz), 'utf8')] as const);
const con = (re: RegExp, salvo: string[] = []) => ficheros.filter(([f, t]) => !salvo.includes(f) && re.test(t)).map(([f]) => f);

describe('separación de CMD Quest', () => {
  it('ningún nombre técnico suyo', () => {
    expect(ficheros.length).toBeGreaterThan(90);
    expect(con(/cmdq|cmd-quest/i)).toEqual([]);
    expect(con(/CMD Quest/, ['src/marca.ts'])).toEqual([]);
  });
  it('todas las claves del navegador llevan el identificador propio', () => {
    const claves = ficheros.flatMap(([, t]) => [...t.matchAll(/['"`]([a-z]+):(?:local|\$\{|bienvenida|proyector)/g)].map((m) => m[1]));
    expect(claves.length).toBeGreaterThan(8);
    expect(new Set(claves)).toEqual(new Set([ID_APP]));
  });
  it('el nombre visible está en un solo sitio', () => {
    const fuera = ficheros.filter(([f, t]) => f !== 'src/marca.ts' && t.split('\n').some((l) => l.includes(APP_NAME) && !/^\s*(\/\/|\*|\/\*)/.test(l)));
    expect(fuera.map(([f]) => f)).toEqual([]);
  });
});
