import { describe, expect, it, vi } from 'vitest';
import { MAX_HISTORIAL, PUNTOS_MAXIMOS, anotar, completarTarea, nivelAlcanzado, nota, nuevoIntento, siguienteTarea } from '../../src/game/prueba';

// Cinco tareas por nivel, como en CMD Quest: 75 puntos.
const { TAREAS } = vi.hoisted(() => ({ TAREAS: [1, 2, 3, 4, 5].flatMap((nivel) => [1, 2, 3, 4, 5].map((n) => ({ id: `${nivel}.${n}`, nivel }))) }));
vi.mock('../../src/content/prueba', () => ({ TAREAS_PRUEBA: TAREAS, BASE_PRUEBA: {} }));

const ids = (n: number) => TAREAS.filter((t) => t.nivel <= n).map((t) => t.id);

describe('La Prueba', () => {
  it('nota y nivel', () => {
    expect(PUNTOS_MAXIMOS).toBe(75);
    expect([0, 3, 4, 5].map((n) => nota(ids(n)))).toEqual([0, 4, 6.7, 10]);
    expect(nivelAlcanzado(ids(2))).toBe(2);
    expect(nivelAlcanzado([...ids(2), '3.1'])).toBe(2);
    expect(siguienteTarea(ids(2))?.id).toBe('3.1');
    expect(siguienteTarea(ids(5))).toBeNull();
  });
  it('completar todas las tareas finaliza el intento', () => {
    let i = nuevoIntento('x', 0);
    for (const id of ids(5)) i = completarTarea(i, id);
    expect(i).toMatchObject({ estado: 'finalizado', nota: 10, nivelAlcanzado: 5, puntos: 75 });
  });
  it('el historial se corta en 500', () => {
    let i = nuevoIntento('x', 0);
    for (let n = 0; n < MAX_HISTORIAL + 10; n++) i = anotar(i, { t: n, tarea: '1.1', cmd: 'x', ok: true });
    expect(i.historial).toHaveLength(MAX_HISTORIAL);
  });
});
