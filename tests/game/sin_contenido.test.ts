// La web funciona aunque falten misiones, tareas o transparencias.

import { describe, expect, it, vi } from 'vitest';
import { completarTarea, nivelAlcanzado, nota, nuevoIntento, siguienteTarea } from '../../src/game/prueba';
import { ajustar, presentacionDe } from '../../src/game/transparencias';

vi.mock('../../src/content/prueba', () => ({ TAREAS_PRUEBA: [], BASE_PRUEBA: {} }));

describe('sin contenido', () => {
  it('La Prueba sin tareas no regala nota ni nivel', () => {
    expect([nota([]), nivelAlcanzado([])]).toEqual([0, 0]);
    expect(siguienteTarea([])).toBeNull();
    expect(completarTarea(nuevoIntento('x', 0), 'nada')).toMatchObject({ nota: 0, nivelAlcanzado: 0 });
  });
  it('una misión sin transparencias no falla', () => {
    expect(presentacionDe(99)).toBeNull();
    expect(ajustar({ mision: 99, diapo: 0, paso: 0 })).toEqual({ mision: 1, diapo: 0, paso: 0 });
  });
});
