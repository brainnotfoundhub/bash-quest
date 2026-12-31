import { describe, expect, it, vi } from 'vitest';
import type { FichaComando } from '../../src/content/comandos';
import { buscarComandos, fichaHasta, nivelChuleta } from '../../src/game/chuleta';
import { progresoVacio } from '../../src/game/progreso';

vi.mock('../../src/content/missions', async () => ({ MISIONES: (await import('../misiones_de_prueba')).MISIONES_DE_PRUEBA }));

const hecha = { tutorialHecho: true, retos: {}, completada: true, estrellas: 1 };
const FICHAS: FichaComando[] = [
  { id: 'uno', nombre: 'uno', alias: ['first'], mision: 1, resumen: 'Hace algo rápido.', paraQue: 'Probar.', sintaxis: ['uno'], cubre: [], opciones: [{ o: '-a', d: 'Básica' }, { o: '-z', d: 'Oculta', mision: 3 }] },
  { id: 'dos', nombre: 'dos', mision: 2, resumen: 'Otra cosa.', paraQue: 'Probar.', sintaxis: ['dos'], cubre: [] },
];
const ids = (consulta: string, nivel: number) => buscarComandos(consulta, nivel, FICHAS).map((f) => f.id);

describe('chuleta: nivel y búsqueda', () => {
  it('nivel = misión en curso o última completada', () => {
    const p = progresoVacio();
    expect(nivelChuleta(p, 0, false)).toBe(0);
    expect(nivelChuleta(p, 3, false)).toBe(1);
    p.misiones.m01 = hecha;
    p.misiones.m02 = hecha;
    expect(nivelChuleta(p, 3, false)).toBe(3);
    expect(nivelChuleta(p, 2, false)).toBe(2);
    expect(nivelChuleta(p, 0, true)).toBe(3);
  });
  it('oculta comandos y opciones que aún no tocan', () => {
    expect(fichaHasta(FICHAS[1], 1)).toBeNull();
    expect(fichaHasta(FICHAS[0], 1)!.opciones!.map((o) => o.o)).toEqual(['-a']);
    expect(fichaHasta(FICHAS[0], 3)!.opciones).toHaveLength(2);
  });
  it('busca sin mayúsculas ni tildes, por nombre, alias u opción', () => {
    expect(ids('FIRST', 3)).toEqual(['uno']);
    expect(ids('rapido', 3)).toEqual(['uno']);
    expect([ids('oculta', 1), ids('oculta', 3)]).toEqual([[], ['uno']]);
    expect([ids('', 1), ids('', 2)]).toEqual([['uno'], ['uno', 'dos']]);
  });
});
