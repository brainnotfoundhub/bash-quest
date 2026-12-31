import { describe, expect, it } from 'vitest';
import { POLITICA_LIBRE, rutaAbsoluta } from '../../src/engine';
import { estadoDe, importarLaboratorio, laboratorioNuevo } from '../../src/game/laboratorio';

describe('Laboratorio', () => {
  it('exportar e importar conserva el disco', () => {
    const s = laboratorioNuevo(POLITICA_LIBRE);
    s.vfs.escribirFichero(rutaAbsoluta('/home/alumno/nota.txt'), 'hola\n');
    const otra = importarLaboratorio(JSON.stringify(estadoDe(s)), POLITICA_LIBRE)!;
    expect(otra.vfs.leerFichero(rutaAbsoluta('/home/alumno/nota.txt'))).toEqual({ ok: true, valor: 'hola\n' });
    expect(otra.textoPrompt()).toBe('alumno@aula:~$ ');
  });
  it('un fichero que no es un Laboratorio no se importa', () => {
    expect(importarLaboratorio('{"x":1}', POLITICA_LIBRE)).toBeNull();
    expect(importarLaboratorio('no es json', POLITICA_LIBRE)).toBeNull();
  });
});
