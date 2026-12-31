// Volver atrás en el tutorial: el escenario vuelve a como estaba al empezar el paso.

import { describe, expect, it } from 'vitest';
import { RelojAjustable, SalidaCapturada, formatearRuta, rutaAbsoluta } from '../../src/engine';
import { crearEscenario, instantanea, pasoAnterior } from '../../src/game/escenario';
import { MISIONES_DE_PRUEBA } from '../misiones_de_prueba';

const [m] = MISIONES_DE_PRUEBA;

describe('instantanea', () => {
  it('recupera ficheros, carpeta actual y reloj, y conserva el historial', async () => {
    const shell = crearEscenario(m, { reloj: '01/02/2020 10:00' });
    const nuevo = rutaAbsoluta('/home/alumno/nuevo.txt');
    const foto = instantanea(shell);
    shell.vfs.escribirFichero(nuevo, 'x');
    (shell.reloj as RelojAjustable).ajustar(new Date(2030, 0, 1));
    await shell.ejecutar('una orden', { salida: new SalidaCapturada() });

    const vuelta = foto();
    expect(vuelta.vfs.buscar(nuevo)).toBeNull();
    expect(formatearRuta(vuelta.rutaActual())).toBe('/home/alumno');
    expect(vuelta.reloj.ahora().getFullYear()).toBe(2020);
    expect(vuelta.historial.todas()).toEqual(['una orden']);

    // Cada vuelta es un shell nuevo: lo que se haga en uno no afecta a la foto.
    vuelta.vfs.escribirFichero(nuevo, 'x');
    expect(foto().vfs.buscar(nuevo)).toBeNull();
  });
});

describe('pasoAnterior', () => {
  it('en el primer paso no hay vuelta atrás', () => expect(pasoAnterior(0, null)).toBeNull());
  it('practicando el paso k, al k-1', () => expect(pasoAnterior(3, null)).toBe(2));
  it('leyendo «Qué has visto» del paso k, a repetir el k', () => {
    expect(pasoAnterior(0, 0)).toBe(0);
    expect(pasoAnterior(4, 4)).toBe(4);
  });
  it('con el tutorial completado, al último paso', () => expect(pasoAnterior(m.tutorial.length, null)).toBe(m.tutorial.length - 1));
});
