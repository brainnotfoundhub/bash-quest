import { describe, expect, it } from 'vitest';
import { MISIONES_DE_PRUEBA } from '../misiones_de_prueba';
import { rutaAbsoluta } from '../../src/engine';
import { type SituacionReto, ambienteDeReto } from '../../src/game/ambiente';
import { crearEscenario, escenarioTrasLocalizar } from '../../src/game/escenario';
import { RASTREO_MAX, rastreoTrasOrden } from '../../src/game/rastreo';
import { SeguimientoReto } from '../../src/game/reglas';

describe('rastreo', () => {
  it('los fallos lo suben y superar un reto lo baja, sin pasar de cero', () => {
    expect(rastreoTrasOrden(1, 1, false)).toEqual({ nivel: 2, localizado: false });
    expect(rastreoTrasOrden(3, 0, false)).toEqual({ nivel: 3, localizado: false });
    expect(rastreoTrasOrden(3, 0, true)).toEqual({ nivel: 1, localizado: false });
    expect(rastreoTrasOrden(1, 0, true)).toEqual({ nivel: 0, localizado: false });
  });

  it('al llegar al máximo te localizan y se vuelve a empezar sin rastro', () => {
    expect(rastreoTrasOrden(RASTREO_MAX - 1, 1, false)).toEqual({ nivel: 0, localizado: true });
  });

  it('superar el reto con el rastreo casi al máximo no te localiza', () => {
    expect(rastreoTrasOrden(RASTREO_MAX - 1, 0, true).localizado).toBe(false);
  });

  it('empezar de nuevo mantiene fallos y pistas, y volver a avanzar no cuenta como fallo', () => {
    const s = new SeguimientoReto();
    for (let i = 0; i < 3; i++) s.registrar(true, 2);
    s.abrirPista(1);
    s.empezarDeNuevo();
    expect([s.fallos, s.pistasAbiertas]).toEqual([3, 1]);
    for (let i = 0; i < 3; i++) s.registrar(false, 0);
    s.registrar(false, 1);
    expect(s.fallos).toBe(3);
  });
});

describe('ambiente de un reto', () => {
  const base: SituacionReto = { superado: false, jefe: false, racha: 0, rastreo: 0 };
  const color = (s: Partial<SituacionReto>) => ambienteDeReto({ ...base, ...s });

  it('el color sigue el rastreo, y el jefe empieza ya en naranja', () => {
    expect([0, 1, 2, 3, 4, 5].map((rastreo) => color({ rastreo }))).toEqual(['calma', 'rastreo-bajo', 'rastreo-bajo', 'rastreo-medio', 'rastreo-medio', 'rastreo-alto']);
    expect([0, 1, 2, 3, 4, 5].map((rastreo) => color({ rastreo, jefe: true }))).toEqual(['jefe', 'jefe', 'jefe', 'rastreo-medio', 'rastreo-medio', 'rastreo-alto']);
  });

  it('al superarlo, acierto o racha', () => {
    expect(color({ superado: true, racha: 4, rastreo: 5 })).toBe('acierto');
    expect(color({ superado: true, racha: 5 })).toBe('racha');
  });
});

describe('escenario tras ser localizado', () => {
  it('conserva los scripts del alumno y el historial, y deshace lo demás', () => {
    const [m] = MISIONES_DE_PRUEBA;
    const [reto] = m.retos;
    const ruta = (f: string) => rutaAbsoluta(`/home/alumno/${f}`);
    const s = crearEscenario(m, reto);
    s.vfs.escribirFichero(ruta('mio.sh'), 'mio');
    s.vfs.escribirFichero(ruta('serie.sh'), 'arreglado');
    s.vfs.escribirFichero(ruta('copia.sh'), 'de serie'); // copia de uno del escenario: no es suyo
    s.vfs.escribirFichero(ruta('suelto.txt'), 'x');
    s.historial.agregar('una orden');
    const n = escenarioTrasLocalizar(m, reto, s);
    const leer = (f: string) => {
      const x = n.vfs.leerFichero(ruta(f));
      return x.ok ? x.valor : null;
    };
    expect(['mio.sh', 'serie.sh', 'copia.sh', 'suelto.txt'].map(leer)).toEqual(['mio', 'arreglado', null, null]);
    expect(n.historial.todas()).toEqual(['una orden']);
  });
});
