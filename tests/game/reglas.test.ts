import { describe, expect, it } from 'vitest';
import type { Validator } from '../../src/content/missions/types';
import { Vfs } from '../../src/engine';
import { SeguimientoReto, estrellas, xpReto } from '../../src/game/reglas';
import { type EventoOrden, avance, validar } from '../../src/game/validadores';
import { cargarProgreso, guardarProgreso, progresoVacio, rango } from '../../src/game/progreso';

const ev = (linea: string, extra: Partial<EventoOrden> = {}): EventoOrden => ({
  linea,
  salida: '',
  codigos: [],
  cwd: '/',
  prompt: 'alumno@aula:/$ ',
  ...extra,
});

describe('fallos y pistas (GDD 6.3 y 6.4)', () => {
  it('un error es un fallo; 4 órdenes sin avanzar, otro', () => {
    const s = new SeguimientoReto();
    s.registrar(true, 0);
    expect(s.fallos).toBe(1);
    for (let i = 0; i < 3; i++) s.registrar(false, 0);
    expect(s.fallos).toBe(1);
    s.registrar(false, 0);
    expect(s.fallos).toBe(2);
  });

  it('avanzar reinicia la cuenta de órdenes sin avance', () => {
    const s = new SeguimientoReto();
    for (let i = 0; i < 3; i++) s.registrar(false, 0);
    s.registrar(false, 1);
    for (let i = 0; i < 3; i++) s.registrar(false, 1);
    expect(s.fallos).toBe(0);
  });

  it('pista 1 al 3.er fallo; la 2 al 6.º y solo tras abrir la 1; aviso al 8.º', () => {
    const s = new SeguimientoReto();
    for (let i = 0; i < 2; i++) s.registrar(true, 0);
    expect(s.abrirPista(1)).toBe(false);
    s.registrar(true, 0);
    expect(s.pista1Desbloqueada).toBe(true);
    for (let i = 0; i < 3; i++) s.registrar(true, 0);
    expect(s.pista2Desbloqueada).toBe(false);
    expect(s.abrirPista(2)).toBe(false);
    expect(s.abrirPista(1)).toBe(true);
    expect(s.abrirPista(1)).toBe(false); // abrirla otra vez no cuenta
    expect(s.abrirPista(2)).toBe(true);
    expect(s.pistasAbiertas).toBe(2);
    expect(s.avisoProfesor).toBe(false);
    s.registrar(true, 0);
    s.registrar(true, 0);
    expect(s.avisoProfesor).toBe(true);
  });

  it('XP y estrellas (GDD 5.1 y 5.2)', () => {
    expect(xpReto(false, 0, 0)).toBe(15);
    expect(xpReto(false, 1, 0)).toBe(10);
    expect(xpReto(true, 0, 1)).toBe(25);
    expect(xpReto(true, 0, 0)).toBe(30);
    expect(estrellas(0, 3)).toBe(3);
    expect(estrellas(0, 4)).toBe(2);
    expect(estrellas(3, 8)).toBe(2);
    expect(estrellas(3, 9)).toBe(1);
  });
});

describe('validadores (GDD 10)', () => {
  const vfs = new Vfs({ a: { 'f.txt': 'hola\n' } });

  it('seq exige orden; all no', async () => {
    const seq = { t: 'seq' as const, items: [{ t: 'ran' as const, patron: '^uno$' }, { t: 'ran' as const, patron: '^dos$' }] };
    const all = { ...seq, t: 'all' as const };
    const eventos = [ev('dos'), ev('uno')];
    expect(await validar(seq, { eventos, vfs })).toEqual({ ok: false, objetivos: [{ ok: true }, { ok: false }] });
    expect((await validar(all, { eventos, vfs })).ok).toBe(true);
    expect((await validar(seq, { eventos: [...eventos, ev('dos')], vfs })).ok).toBe(true);
  });

  it('out: último o cualquiera, con noContiene', async () => {
    const eventos = [ev('dos', { salida: 'Sistema [Versión 10]' }), ev('uno')];
    expect((await validar({ t: 'out', contiene: 'Versión', ambito: 'ultimo' }, { eventos, vfs })).ok).toBe(false);
    expect((await validar({ t: 'out', contiene: 'Versión', ambito: 'cualquiera' }, { eventos, vfs })).ok).toBe(true);
    expect((await validar({ t: 'out', regex: 'Versión', noContiene: 'Sistema', ambito: 'cualquiera' }, { eventos, vfs })).ok).toBe(false);
  });

  it('cwd y prompt miran la historia; fs mira el estado actual', async () => {
    const eventos = [ev('uno', { cwd: '/a' }), ev('dos', { prompt: 'Neo> ' })];
    const ok = async (v: Validator) => (await validar(v, { eventos, vfs })).ok;
    expect(await ok({ t: 'cwd', ruta: '/a/' })).toBe(true);
    expect(await ok({ t: 'cwd', ruta: '/A' })).toBe(false);
    expect(await ok({ t: 'prompt', igual: 'Neo> ' })).toBe(true);
    expect(await ok({ t: 'fs', asserts: [{ contenido: '/a/f.txt', lineas: ['hola'] }] })).toBe(true);
    expect(await ok({ t: 'fs', asserts: [{ existe: '/a/F.txt' }] })).toBe(false);
    expect(await ok({ t: 'fs', asserts: [{ arbolIgual: '/', esperado: { a: { 'f.txt': '' } } }] })).toBe(true);
    expect(await ok({ t: 'fs', asserts: [{ arbolIgual: '/', esperado: { a: {} } }] })).toBe(false);
  });

  it('avance cuenta objetivos', () => {
    expect(avance({ ok: false, objetivos: [{ ok: true }, { ok: false }] })).toBe(1);
    expect(avance({ ok: true, objetivos: [] })).toBe(1);
  });
});

describe('progreso local', () => {
  it('se guarda y se carga; datos rotos dan progreso vacío', () => {
    const almacen = new Map<string, string>();
    const st = { getItem: (k: string) => almacen.get(k) ?? null, setItem: (k: string, v: string) => void almacen.set(k, v) };
    const p = progresoVacio();
    p.misiones.m01 = { tutorialHecho: true, retos: { 'm01-r1': { xp: 15, fallos: 0, pistas: 0 } }, completada: true, estrellas: 3 };
    guardarProgreso(p, st);
    expect(cargarProgreso(st)).toEqual(p);
    almacen.set('bashquest:local:progreso', '{roto');
    expect(cargarProgreso(st)).toEqual(progresoVacio());
    expect(rango(p, () => 1)).toBe('Novato');
    expect(rango(p, () => 3)).toBe('Despierto');
  });
});
