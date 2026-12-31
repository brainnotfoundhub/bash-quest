// Rutas de Linux: un solo árbol que empieza en `/`, y mayúsculas y minúsculas distintas.

/** Ruta absoluta: componentes desde la raíz, sin '.', '..' ni vacíos. */
export interface RutaAbs {
  partes: string[];
}

/** Resuelve `texto` desde la carpeta `cwd`. No comprueba que exista. */
export function resolverRuta(texto: string, cwd: RutaAbs): RutaAbs {
  const partes = texto.startsWith('/') ? [] : [...cwd.partes];
  for (const c of texto.split('/')) {
    if (c === '' || c === '.') continue;
    if (c === '..') partes.pop(); // en la raíz se queda en la raíz
    else partes.push(c);
  }
  return { partes };
}

export function formatearRuta(r: RutaAbs): string {
  return `/${r.partes.join('/')}`;
}

export function rutaPadre(r: RutaAbs): RutaAbs | null {
  return r.partes.length ? { partes: r.partes.slice(0, -1) } : null;
}

export function nombreFinal(r: RutaAbs): string {
  return r.partes[r.partes.length - 1] ?? '';
}

/** Analiza una ruta absoluta escrita. Para escenarios y validadores. */
export function rutaAbsoluta(texto: string): RutaAbs {
  if (!texto.startsWith('/')) throw new Error(`Ruta absoluta no válida: ${texto}`);
  return resolverRuta(texto, { partes: [] });
}
