// Explicaciones del Tutor para cada error. Tono: breve, amable, en segunda persona y sin culpar. El
// terminal siempre muestra el error real del sistema; esto sale aparte, en el panel.

import type { CodigoError } from '../engine';

export interface Explicacion {
  titulo: string;
  explicacion: string;
}

export const EXPLICACIONES: Record<CodigoError, Explicacion> = {
  NO_APRENDIDO: {
    titulo: 'Todavía no',
    explicacion: 'Esa orden llegará en una misión más adelante. De momento resuelve el reto con lo que ya has visto.',
  },
  FUERA_DE_AULA: {
    titulo: 'Desactivado en el aula',
    explicacion: 'Esa orden existe en Linux, pero este simulador no la ofrece. No has escrito nada mal.',
  },
  NO_IMPLEMENTADO: {
    titulo: 'Aún no está',
    explicacion: 'Esta parte del simulador todavía no está hecha. Avisa al profesor.',
  },
};
