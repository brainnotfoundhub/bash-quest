import { describe, expect, it, vi } from 'vitest';
import type { Transparencias } from '../../src/content/transparencias';
import { ajustar, anterior, clicsVista, colorear, lineasConsola, presentacionDe, siguiente } from '../../src/game/transparencias';

const { DATOS } = vi.hoisted(() => ({
  DATOS: {
    mision: 1,
    objetivo: '',
    notasPortada: '',
    ordenes: {},
    repaso: [['a', 'b'], ['c', 'd']],
    diapos: [{ titulo: 'Una', notas: '', cuerpo: [{ t: 'consola', lineas: ['$ uno', 'sale', '$ dos'] }, { t: 'nota', md: 'x' }] }],
  } satisfies Transparencias as Transparencias,
}));
vi.mock('../../src/content/transparencias', () => ({ TRANSPARENCIAS: [DATOS] }));
vi.mock('../../src/content/missions', async () => ({ MISIONES: (await import('../misiones_de_prueba')).MISIONES_DE_PRUEBA }));

describe('avanzar y retroceder', () => {
  it('se recorre entera hacia delante y se vuelve por el mismo camino', () => {
    const p = presentacionDe(1)!;
    const camino = [{ mision: 1, diapo: 0, paso: 0 }];
    for (let x = siguiente(camino[0]); x !== camino.at(-1); x = siguiente(x)) camino.push(x);
    expect(camino).toHaveLength(p.vistas.reduce((n, v) => n + 1 + clicsVista(v, p.datos), 0));
    let atras = camino.at(-1)!;
    for (const esperado of camino.toReversed().slice(1)) {
      atras = anterior(atras);
      expect(atras).toEqual(esperado);
    }
    expect(anterior(atras)).toBe(atras);
  });
  it('una posición imposible se corrige', () => {
    expect(ajustar({ mision: 99, diapo: NaN, paso: -3 })).toEqual({ mision: 1, diapo: 0, paso: 0 });
    expect(ajustar({ mision: 1, diapo: 500, paso: 500 }).diapo).toBe(presentacionDe(1)!.vistas.length - 1);
  });
});

describe('consolas', () => {
  it('distingue lo que se teclea de lo que responde el sistema', () => {
    expect(lineasConsola(['$ uno', 'sale', 'alumno@aula:~/a b$ dos', '# comentario'])).toEqual([
      { paso: 0, prompt: '$ ', orden: 'uno' },
      { paso: 1, salida: 'sale' },
      { paso: 1, prompt: 'alumno@aula:~/a b$ ', orden: 'dos' },
      { paso: 2, salida: '# comentario' },
    ]);
  });
  it.each([
    ['uno -l /etc ~/a nota.txt x', ['uno:orden', '-l:opcion', '/etc:ruta', '~/a:ruta', 'nota.txt:ruta', 'x:texto']],
    ['uno "a b/c" | dos > f.txt', ['uno:orden', '"a b/c":ruta', '|:texto', 'dos:orden', '>:texto', 'f.txt:ruta']],
    ['uno && dos', ['uno:orden', '&&:texto', 'dos:orden']],
    ['# nota', ['# nota:texto']],
  ])('colorea %s', (linea, esperado) => {
    expect(colorear(linea).filter(([t]) => t.trim()).map(([t, c]) => `${t}:${c}`)).toEqual(esperado);
  });
  it('no pierde ni cambia ningún carácter', () => {
    for (const l of ['  uno "sin cerrar', "x='a b' y", 'a|b;c  ', '']) expect(colorear(l).map(([t]) => t).join('')).toBe(l);
  });
});
