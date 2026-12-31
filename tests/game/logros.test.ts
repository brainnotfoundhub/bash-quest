import { describe, expect, it } from 'vitest';
import type { HechoLinea } from '../../src/engine';
import { progresoADoc, progresoDesdeDoc } from '../../src/firebase/modelo';
import { LOGROS, logrosDeMision, logrosDeOrden, rachaTrasReto } from '../../src/game/logros';
import { type Progreso, progresoVacio } from '../../src/game/progreso';
import { RANGOS, rangoDe } from '../../src/game/rangos';

const propio = { scriptPropio: () => true };

describe('logros de una orden', () => {
  const orden = (hechos: HechoLinea[] = [], codigos: string[] = []) => ({ linea: 'x', codigos, hechos });

  it('primer comando en cualquier orden no vacía', () => {
    expect(logrosDeOrden(orden(), propio)).toEqual(['primer_comando']);
    expect(logrosDeOrden({ ...orden(), linea: ' ' }, propio)).toEqual([]);
    expect(logrosDeOrden(orden([], ['NO_IMPLEMENTADO']), propio)).toEqual([]);
  });

  it('parar un script con Ctrl+C da "Domador de bucles"', () => {
    expect(logrosDeOrden(orden([{ t: 'interrupcion' }]), propio)).toContain('domador_bucles');
  });

  it('Escritor: script propio y sin errores', () => {
    const script: HechoLinea[] = [{ t: 'script', ruta: '/home/alumno/mio.sh' }];
    expect(logrosDeOrden(orden(script), propio)).toContain('escritor');
    expect(logrosDeOrden(orden(script, ['FUERA_DE_AULA']), propio)).not.toContain('escritor');
    expect(logrosDeOrden(orden(script), { scriptPropio: () => false })).not.toContain('escritor');
  });

  it('Explorador a las 25 órdenes del Laboratorio', () => {
    const o = { linea: 'x', codigos: [], hechos: [] };
    expect(logrosDeOrden(o, { ...propio, laboratorio: { ordenes: 24 } })).not.toContain('explorador');
    expect(logrosDeOrden(o, { ...propio, laboratorio: { ordenes: 25 } })).toContain('explorador');
  });
});

describe('logros de retos y misiones', () => {
  it('racha de 5 a la primera; un fallo la corta', () => {
    let r = 0;
    for (let i = 0; i < 4; i++) {
      const x = rachaTrasReto(r, true);
      expect(x.logros).toEqual([]);
      r = x.racha;
    }
    expect(rachaTrasReto(r, true).logros).toEqual(['racha_5']);
    expect(rachaTrasReto(r, false)).toEqual({ racha: 0, logros: [] });
  });

  it('misión: sin ayuda y perfeccionista', () => {
    expect(logrosDeMision(0, 3)).toEqual(['sin_pistas', 'perfeccionista']);
    expect(logrosDeMision(1, 2)).toEqual([]);
  });

  it('los ids no se repiten', () => {
    expect(new Set(LOGROS.map((l) => l.id)).size).toBe(LOGROS.length);
  });
});

describe('rangos', () => {
  const con = (...ns: number[]): Progreso => ({
    ...progresoVacio(),
    misiones: Object.fromEntries(ns.map((n) => [`m${String(n).padStart(2, '0')}`, { tutorialHecho: true, retos: {}, completada: true, estrellas: 1 }])),
  });
  const numero = (id: string) => Number(id.slice(1));
  it('por misiones completadas', () => {
    expect(rangoDe(progresoVacio(), numero).id).toBe('novato');
    expect(rangoDe(con(1, 2, 3), numero).id).toBe('despierto');
    expect(rangoDe(con(1, 2, 3, 7, 11), numero).id).toBe('operador');
    expect(rangoDe(con(17), numero).id).toBe('novato'); // Oráculo es la misión 18
    expect(rangoDe(con(18), numero).id).toBe('oraculo');
    expect(rangoDe({ ...con(1), mejorNivelPrueba: 5 }, numero).id).toBe('neo');
    expect(RANGOS).toHaveLength(7);
  });

  it('logros y nivel de la Prueba van y vuelven de Firestore', () => {
    const p: Progreso = { ...con(2), logros: { escritor: 1234 }, mejorNivelPrueba: 3 };
    const d = progresoADoc(p, 'despierto');
    expect(d.logros).toEqual({ escritor: 1234 });
    expect(progresoDesdeDoc(d)).toMatchObject({ logros: { escritor: 1234 }, mejorNivelPrueba: 3 });
    expect(progresoDesdeDoc({ ...d, logros: { neo: { toMillis: () => 99 } as unknown as number } }).logros).toEqual({ neo: 99 });
  });
});
