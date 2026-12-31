// Estilo «La nave»: escenas muy cortas de la tripulación al empezar y al terminar cada misión.
// Pocas líneas a propósito: es ambientación, no lectura obligatoria (Espacio o Intro las pasan).

import type { IdAvatar } from '../avatar/personajes';

export type IdPersonaje = 'morfeo' | 'tanque' | 'trinity' | 'switch' | 'apoc' | 'mouse' | 'cypher';

export const PERSONAJES: Record<IdPersonaje, { nombre: string; avatar: IdAvatar }> = {
  morfeo: { nombre: 'Morfeo', avatar: 'morfeo' },
  tanque: { nombre: 'Tanque', avatar: 'tanque' },
  trinity: { nombre: 'Trinity', avatar: 'trinity' },
  switch: { nombre: 'Switch', avatar: 'switch' },
  apoc: { nombre: 'Apoc', avatar: 'apoc' },
  mouse: { nombre: 'Mouse', avatar: 'mouse' },
  cypher: { nombre: 'Cypher', avatar: 'cypher' },
};

export interface Linea {
  quien: IdPersonaje;
  texto: string;
}

export interface Escena {
  inicio: Linea[];
  fin: Linea[];
}

/** Escenas por número de misión. Vacío hasta que esté la historia nueva. */
export const HISTORIA: Record<number, Escena> = {};

/** Tanque explica el rastreo antes de los retos de una misión que lo tiene. */
export const LINEAS_RASTREO: Linea[] = [
  {
    quien: 'tanque',
    texto: 'Cuidado: ahora los agentes escuchan. Cada fallo sube el **rastreo** y la pantalla se pone naranja. Cada reto superado lo baja.',
  },
  { quien: 'tanque', texto: 'Si te localizan, te saco y repites ese reto. No hay reloj: piensa con calma antes de pulsar Enter.' },
];

/** Tanque, cuando el rastreo llega al máximo. */
export const LINEA_LOCALIZADO: Linea = {
  quien: 'tanque',
  texto: '¡Te han localizado! Te he sacado a tiempo. Este reto empieza de nuevo y ya no hay rastro de ti. Los retos superados siguen siendo tuyos.',
};

/** Morfeo antes de La Prueba. */
export const LINEA_PRUEBA: Linea = {
  quien: 'morfeo',
  texto: 'Ha llegado la hora. Ahí dentro nadie puede ayudarte: solo tú y la consola.',
};
