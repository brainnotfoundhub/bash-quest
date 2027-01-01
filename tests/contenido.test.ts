// Reglas que cumple todo el contenido. Con las listas vacías pasan sin comprobar nada: empiezan a
// trabajar solas en cuanto se escribe la primera misión.

import { describe, expect, it } from 'vitest';
import { ALERTAS } from '../src/content/alertas';
import { COMANDOS } from '../src/content/comandos';
import { MISIONES, NUMERO_PRUEBA } from '../src/content/missions';
import { EXTRAS } from '../src/content/missions/extras';
import type { Solucion, Validator } from '../src/content/missions/types';
import { TAREAS_PRUEBA } from '../src/content/prueba';
import { TRANSPARENCIAS } from '../src/content/transparencias';
import { type Editor, type Entrada, Interrupcion, MISION_DE_COMANDO, SalidaCapturada, type Shell, formatearRuta } from '../src/engine';
import { crearEscenario } from '../src/game/escenario';
import { escenarioTarea } from '../src/game/prueba';
import { type EventoOrden, validar } from '../src/game/validadores';

/** Lo que hace el alumno mientras una orden espera: nada, salvo que la solución la corte con Ctrl+C. */
let alEsperar = () => {};
const sinEspera = async () => alEsperar();

/** Teclea una solución. `antes` se llama antes de cada orden, con lo hecho hasta entonces. */
async function teclear(shell: Shell, s: Solucion, antes?: (orden: string, eventos: EventoOrden[]) => Promise<void>): Promise<EventoOrden[]> {
  const eventos: EventoOrden[] = [];
  const respuestas = [...(s.respuestas ?? [])];
  const interrupcion = new Interrupcion();
  const leer = async () => {
    const r = respuestas.shift() ?? null;
    if (r !== '^C') return r;
    interrupcion.pedir();
    return null;
  };
  // Una orden que no termina sola: se deja correr un poco antes de cortarla.
  let esperas = 0;
  alEsperar = () => {
    if (respuestas[0] !== '^C' || ++esperas <= 25) return;
    respuestas.shift();
    esperas = 0;
    interrupcion.pedir();
  };
  const teclado: Entrada = { leerLinea: leer, leerTecla: leer };
  const editor: Editor = {
    async abrir({ ruta, guardar }) {
      const texto = s.ficheros?.[ruta];
      if (texto === undefined) throw new Error(`El editor abre ${ruta}, que no está en la solución`);
      guardar(texto);
    },
  };
  for (const linea of s.comandos ?? []) {
    await antes?.(linea, eventos);
    const salida = new SalidaCapturada();
    const { codigos } = await shell.ejecutar(linea, { salida, teclado, editor, interrupcion });
    eventos.push({ linea, salida: salida.texto, codigos, cwd: formatearRuta(shell.rutaActual()), prompt: shell.textoPrompt() });
  }
  return eventos;
}

async function comprobar(id: string, shell: Shell, validador: Validator, solucion: Solucion) {
  expect((await validar(validador, { eventos: [], vfs: shell.vfs })).ok, `${id} está superado sin hacer nada`).toBe(false);
  const eventos = await teclear(shell, solucion);
  const r = await validar(validador, { eventos, vfs: shell.vfs });
  expect(r, `${id}\n${eventos.map((e) => `${e.linea}\n${e.salida}`).join('\n')}`).toMatchObject({ ok: true });
}

describe('misiones', () => {
  it('van en orden, con ids propios, un jefe al final y un extra, una alerta y una presentación cada una', () => {
    expect(MISIONES.map((m) => m.numero)).toEqual(MISIONES.map((_, i) => i + 1));
    expect(MISIONES.map((m) => m.id)).toEqual(MISIONES.map((m) => `m${String(m.numero).padStart(2, '0')}`));
    for (const m of MISIONES) expect(m.retos.at(-1)?.jefe, m.id).toBe(true);
    expect(Object.keys(EXTRAS)).toEqual(MISIONES.map((m) => m.id));
    expect(ALERTAS.map((a) => a.mision)).toEqual(MISIONES.map((m) => m.id));
    expect(TRANSPARENCIAS.map((t) => t.mision)).toEqual(MISIONES.map((m) => m.numero));
    const ids = MISIONES.flatMap((m) => [...m.tutorial, ...m.retos].map((x) => x.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('cada paso práctico tiene su «Qué has visto»', () => {
    for (const p of MISIONES.flatMap((m) => m.tutorial)) if (!p.informativo) expect(p.explicacion?.trim(), p.id).toBeTruthy();
  });

  it('cada objetivo que ve el alumno tiene un nombre propio y corto', () => {
    for (const { id, validador: v } of [...MISIONES.flatMap((m) => [...m.tutorial, ...m.retos]), ...Object.values(EXTRAS), ...ALERTAS]) {
      if (v?.t !== 'all' && v?.t !== 'seq') continue;
      const nombres = v.items.map((i) => i.nombre?.trim() ?? '');
      for (const n of nombres) expect(n.length > 0 && n.length <= 40, `${id}: «${n}»`).toBe(true);
      expect(new Set(nombres).size, id).toBe(nombres.length);
    }
  });
});

describe('todo se supera con su solución, y no antes', () => {
  it('tutoriales: cada paso acaba con su última orden', async () => {
    for (const m of MISIONES) {
      const shell = crearEscenario(m, null, sinEspera);
      for (const p of m.tutorial) {
        const v = p.validador;
        if (!v) continue;
        const eventos = await teclear(shell, p.solucion ?? { comandos: [p.comandoSugerido ?? ''] }, async (orden, hechos) => {
          expect((await validar(v, { eventos: hechos, vfs: shell.vfs })).ok, `${p.id} se completa antes de «${orden}»`).toBe(false);
        });
        expect(await validar(v, { eventos, vfs: shell.vfs }), p.id).toMatchObject({ ok: true });
      }
    }
  });
  it('retos, extras y alertas', async () => {
    for (const m of MISIONES)
      for (const r of [...m.retos, EXTRAS[m.id], ...ALERTAS.filter((a) => a.mision === m.id)]) await comprobar(r.id, crearEscenario(m, r, sinEspera), r.validador, r.solucion);
  });
  it('tareas de La Prueba', async () => {
    for (const t of TAREAS_PRUEBA) await comprobar(t.id, escenarioTarea(t, sinEspera), t.validador, t.solucion);
  });
});

describe('chuleta', () => {
  it('explica todas las órdenes de cada misión, en esa misión o antes', () => {
    for (const m of MISIONES)
      for (const c of m.comandosNuevos) expect(COMANDOS.find((f) => f.cubre.includes(c))?.mision ?? Infinity, `${m.id}: ${c}`).toBeLessThanOrEqual(m.numero);
    expect(new Set(COMANDOS.map((f) => f.id)).size).toBe(COMANDOS.length);
  });
  it('cada orden de la política tiene ficha en su misión', () => {
    for (const [orden, n] of Object.entries(MISION_DE_COMANDO)) {
      expect(COMANDOS.find((f) => [f.nombre, ...(f.alias ?? []), ...f.cubre].includes(orden))?.mision, orden).toBe(n);
      expect(n).toBeLessThan(NUMERO_PRUEBA);
    }
  });
});
