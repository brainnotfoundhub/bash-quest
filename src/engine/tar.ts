// El formato de las copias de `tar`.

import { PESO, bytesDe } from './orden';

/** El fichero de copia guarda los datos en texto; el tamaño que enseña `ls` se calcula aparte. */
export interface Pieza {
  ruta: string;
  tipo: 'fichero' | 'carpeta';
  modo: number;
  dueno: string;
  grupo: string;
  mtime: number;
  contenido: string;
}
const MARCA = 'ustar\u0000';
const MARCA_GZ = '\u001f\u008b';

/** Relleno para que la copia ocupe lo que ocuparía: bloques de 512 y total múltiplo de 10240. */
export function empaquetar(piezas: Pieza[], gz: boolean): string {
  const datos = JSON.stringify(piezas);
  if (gz) return `${MARCA_GZ}${datos}`;
  const real = Math.ceil((piezas.reduce((s, p) => s + 512 + Math.ceil(bytesDe(p.contenido.replace(PESO, '')) / 512) * 512, 0) + 1024) / 10240) * 10240;
  const t = `${MARCA}${datos}`;
  return t + '\u0000'.repeat(Math.max(0, real - bytesDe(t)));
}
export function desempaquetar(t: string): { piezas: Pieza[]; gz: boolean } | null {
  const marca = [MARCA, MARCA_GZ].find((m) => t.startsWith(m));
  if (!marca) return null;
  try {
    return { piezas: JSON.parse(t.slice(marca.length).replace(/\u0000+$/, '')) as Pieza[], gz: marca === MARCA_GZ };
  } catch {
    return null;
  }
}

/** Una copia ya hecha, para ponerla en un escenario. */
export const copiaTar = (ficheros: Record<string, string>, gz = false): string =>
  empaquetar(Object.entries(ficheros).map(([ruta, contenido]) => ({ ruta, tipo: 'fichero', modo: 0o664, dueno: 'neo', grupo: 'neo', mtime: Date.UTC(2026, 10, 3, 8, 15), contenido })), gz);
