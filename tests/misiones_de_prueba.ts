// Misiones inventadas para probar la lógica del juego sin depender del contenido real.

import type { ExtraDef, MissionDef } from '../src/content/missions/types';

const mision = (numero: number): MissionDef => {
  const id = `m0${numero}`;
  const reto = (n: number) => ({
    id: `${id}-r${n}`,
    titulo: `Reto ${n}`,
    enunciado: 'Haz algo.',
    validador: { t: 'ran' as const, patron: '^algo$' },
    pista1: 'Pista',
    pista2: 'Otra pista',
    solucion: { comandos: ['algo'] },
  });
  return {
    id,
    numero,
    titulo: `Misión de prueba ${numero}`,
    introduccion: '',
    comandosNuevos: [`orden${numero}`],
    baseFs: { home: { alumno: { 'serie.sh': 'de serie' } } },
    cwdInicial: '/home/alumno',
    tutorial: [
      { id: `${id}-t0`, titulo: 'Leer', texto: 'Lee.', informativo: true },
      { id: `${id}-t1`, texto: 'Practica.', comandoSugerido: 'algo', explicacion: 'Eso.', validador: { t: 'ran', patron: '^algo$' } },
    ],
    retos: [reto(1), { ...reto(2), jefe: true }],
  };
};

export const MISIONES_DE_PRUEBA: MissionDef[] = [1, 2, 3].map(mision);

export const EXTRAS_DE_PRUEBA: Record<string, ExtraDef> = Object.fromEntries(
  MISIONES_DE_PRUEBA.map((m) => [m.id, { id: `${m.id}-extra`, titulo: 'Extra', enunciado: 'Haz algo.', validador: m.retos[0].validador, solucion: m.retos[0].solucion }]),
);
