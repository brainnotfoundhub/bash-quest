// Orden alfabético y texto, como en un Ubuntu en español.

const alfabeto = new Intl.Collator('es', { ignorePunctuation: true });

/** Como `ls` y `sort`: sin contar los signos, y la minúscula antes que la mayúscula. */
export function comparar(a: string, b: string): number {
  return alfabeto.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0);
}

export const bytesDe = (texto: string): number => (texto.startsWith(PESO) ? parseInt(texto.slice(PESO.length), 10) : new TextEncoder().encode(texto).length);

/** Así empieza un fichero que finge ocupar mucho: detrás van los bytes. La terminal no enseña esta secuencia. */
export const PESO = '\x1b]peso=';
export const pesado = (bytes: number, texto = ''): string => `${PESO}${bytes}\x07${texto}`;

/** Líneas de un texto, sin la vacía que deja el salto final. */
export function lineasDe(texto: string): string[] {
  const l = texto.split('\n');
  if (l[l.length - 1] === '') l.pop();
  return l;
}
