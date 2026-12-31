// El Tutor adapta la explicación de un error a lo que el alumno ya ha visto: nunca nombra órdenes ni
// conceptos de misiones posteriores. 

import { type CodigoError, MISION_DE_COMANDO } from '../engine';
import { EXPLICACIONES, type Explicacion } from './tutor';

export interface ContextoError {
  /** Lo que escribió el alumno. */
  linea: string;
  /** Número de la misión en curso. */
  mision: number;
}

/** Órdenes de Windows que el alumno ya conoce, su equivalente y la misión en la que se aprende. */
const DE_WINDOWS: Record<string, [orden: string, mision: number]> = {
  cls: ['clear', 1],
  chdir: ['cd', 2],
  md: ['mkdir', 3],
  rd: ['rmdir', 3],
  type: ['cat', 4],
  copy: ['cp', 4],
  xcopy: ['cp -r', 4],
  robocopy: ['cp -r', 4],
  move: ['mv', 4],
  ren: ['mv', 4],
  rename: ['mv', 4],
  del: ['rm', 4],
  erase: ['rm', 4],
  findstr: ['grep', 5],
  where: ['find', 5],
  runas: ['sudo', 6],
  icacls: ['chmod', 8],
  attrib: ['chmod', 8],
  takeown: ['chown', 9],
  tasklist: ['ps', 10],
  taskkill: ['kill', 10],
  ver: ['uname', 11],
  systeminfo: ['uname -a', 11],
  chkdsk: ['df', 11],
  winget: ['apt-get', 11],
  ipconfig: ['ip address', 12],
  tracert: ['traceroute', 12],
  notepad: ['nano', 13],
  edit: ['nano', 13],
};

/** Primera palabra que no es una orden: la que ha buscado bash. */
function noEncontrada(linea: string): string {
  const primeras = linea.split(/[;|&]+/).map((t) => t.trim().split(/\s+/)[0] ?? '');
  return primeras.find((p) => p && !(Object.hasOwn(MISION_DE_COMANDO, p) || p === 'dir')) ?? '';
}

/** Explicación del Tutor para un error, ajustada a la misión en curso. */
export function explicarError(codigo: CodigoError, { linea, mision }: ContextoError): Explicacion {
  const e = EXPLICACIONES[codigo];
  if (codigo === 'ORDEN_NO_ENCONTRADA') {
    const p = noEncontrada(linea);
    const min = p.toLowerCase();
    const conoce = (o: string) => (MISION_DE_COMANDO[o] ?? 99) <= mision;
    if (p !== min && conoce(min)) return { titulo: 'Las mayúsculas cuentan', explicacion: `Para Linux, \`${p}\` y \`${min}\` son distintas. Las órdenes se escriben en minúsculas.` };
    if (min === 'cd..' && mision >= 2) return { titulo: 'Falta un espacio', explicacion: 'En Linux hay que separar la orden de los dos puntos: `cd ..`.' };
    const w = Object.hasOwn(DE_WINDOWS, min) ? DE_WINDOWS[min] : undefined;
    if (w && w[1] <= mision) return { titulo: 'Eso es de Windows', explicacion: `\`${p}\` es una orden de CMD. Aquí se hace con \`${w[0]}\`.` };
    const pegada = /^([a-z]+)-/.exec(p)?.[1];
    if (pegada && conoce(pegada)) return { titulo: 'Falta un espacio', explicacion: `Separa la orden de la opción: \`${pegada} ${p.slice(pegada.length)}\`.` };
  }
  // Hasta la misión 2 no se conoce `ls`.
  if (codigo === 'NO_EXISTE' && mision < 2) return { ...e, explicacion: 'No hay ningún fichero ni directorio con ese nombre. Revisa cómo está escrito: las mayúsculas cuentan.' };
  if (codigo === 'NO_ES_CARPETA' && mision < 2) return { ...e, explicacion: 'Has usado el nombre de un fichero donde hacía falta un directorio.' };
  return e;
}
