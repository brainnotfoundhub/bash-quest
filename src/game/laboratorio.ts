// Laboratorio (GDD 13): terminal libre. Su disco se guarda en este navegador, por usuario
// (`bashquest:{clave}:lab`), y nunca se sube a la red.

import { CLAVE_NEO, SISTEMA, texto } from '../content/missions/sistema';
import { CASA, type Politica, type SemillaVfs, Shell, type VfsJson, Vfs, deserializarVfs, formatearRuta, rutaAbsoluta, serializarVfs } from '../engine';

/** Disco inicial: el sistema y una carpeta personal con algo que tocar. */
export const SEMILLA_LABORATORIO: SemillaVfs = {
  ...SISTEMA,
  home: {
    neo: {
      Documentos: { 'leeme.txt': texto('Esto es tu laboratorio: aquí puedes probar y romper lo que quieras.', `Si sudo te pide la contraseña, es ${CLAVE_NEO}.`), 'tripulacion.txt': 'Trinity\nNeo\nMouse\nApoc\nMorfeo\nSwitch\nTanque\n' },
      Descargas: {},
      '.oculto.txt': 'Me has encontrado.\n',
    },
  },
};

export const CWD_LABORATORIO = CASA;

export interface EstadoLaboratorio {
  version: 1;
  vfs: VfsJson;
  cwd: string;
}

const clave = (usuario: string) => `bashquest:${usuario}:lab`;

/** Laboratorio guardado o, si no hay (o está roto), uno nuevo. */
export function abrirLaboratorio(usuario: string, politica: Politica): Shell {
  const guardado = leerEstado(usuario);
  if (guardado) {
    const shell = desdeEstado(guardado, politica);
    if (shell) return shell;
  }
  return laboratorioNuevo(politica);
}

export function laboratorioNuevo(politica: Politica): Shell {
  return new Shell({ vfs: new Vfs(SEMILLA_LABORATORIO), cwdInicial: CWD_LABORATORIO, politica });
}

function desdeEstado(e: EstadoLaboratorio, politica: Politica): Shell | null {
  try {
    const vfs = deserializarVfs(e.vfs);
    if (!vfs.esCarpeta(rutaAbsoluta(CASA))) return null; // de cuando el usuario era otro
    const cwd = vfs.mirar(rutaAbsoluta(e.cwd)).ok && vfs.esCarpeta(rutaAbsoluta(e.cwd)) ? e.cwd : CWD_LABORATORIO;
    return new Shell({ vfs, cwdInicial: cwd, politica });
  } catch {
    return null;
  }
}

function leerEstado(usuario: string): EstadoLaboratorio | null {
  try {
    const t = localStorage.getItem(clave(usuario));
    return t ? (JSON.parse(t) as EstadoLaboratorio) : null;
  } catch {
    return null;
  }
}

export function estadoDe(shell: Shell): EstadoLaboratorio {
  return { version: 1, vfs: serializarVfs(shell.vfs), cwd: formatearRuta(shell.rutaActual()) };
}

/** Guarda el laboratorio. `false` si no cabe en el navegador. */
export function guardarLaboratorio(usuario: string, shell: Shell): boolean {
  try {
    localStorage.setItem(clave(usuario), JSON.stringify(estadoDe(shell)));
    return true;
  } catch {
    return false;
  }
}

export function borrarLaboratorio(usuario: string): void {
  try {
    localStorage.removeItem(clave(usuario));
  } catch {
    // Nada que borrar.
  }
}

/** Importa un laboratorio exportado (JSON). `null` si el fichero no es válido. */
export function importarLaboratorio(json: string, politica: Politica): Shell | null {
  try {
    const e = JSON.parse(json) as EstadoLaboratorio;
    if (e?.version !== 1 || !e.vfs || typeof e.cwd !== 'string') return null;
    return desdeEstado(e, politica);
  } catch {
    return null;
  }
}
