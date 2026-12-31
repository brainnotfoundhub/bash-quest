import { describe, expect, it } from 'vitest';
import { SalidaCapturada, Shell, Vfs, deserializarVfs, formatearRuta, resolverRuta, rutaAbsoluta, serializarVfs } from '../src/engine';

const ruta = rutaAbsoluta;

describe('frontera del motor', () => {
  it('rutas: relativas, `..` y raíz', () => {
    const en = (t: string) => formatearRuta(resolverRuta(t, ruta('/home/alumno')));
    expect(['x', '../otro/', '/etc//a/./b', '../../../..', '.'].map(en)).toEqual(['/home/alumno/x', '/home/otro', '/etc/a/b', '/', '/home/alumno']);
    expect(() => ruta('home')).toThrow();
  });
  it('disco: distingue mayúsculas y el parche se suma a lo que hay', () => {
    const v = new Vfs({ a: { 'f.txt': 'uno', F: {} } });
    v.aplicarSemilla({ a: { 'F.txt': { contenido: 'dos', mtime: '01/02/2020 10:00' } } });
    expect(v.leerFichero(ruta('/a/f.txt'))).toEqual({ ok: true, valor: 'uno' });
    expect(v.leerFichero(ruta('/a/F.txt'))).toEqual({ ok: true, valor: 'dos' });
    expect(v.leerFichero(ruta('/a/F'))).toEqual({ ok: false, error: 'ES_CARPETA' });
    expect(v.escribirFichero(ruta('/nada/f'), '')).toEqual({ ok: false, error: 'NO_EXISTE' });
    expect(serializarVfs(deserializarVfs(serializarVfs(v)))).toEqual(serializarVfs(v));
  });
  it('el shell provisional avisa y no hace nada más', async () => {
    const s = new Shell({ vfs: new Vfs({ home: { alumno: { docs: {} } } }), cwdInicial: '/home/alumno/docs' });
    const salida = new SalidaCapturada();
    expect((await s.ejecutar('algo', { salida })).codigos).toEqual(['NO_IMPLEMENTADO']);
    expect([salida.stdout, salida.stderr]).toEqual(['', '']);
    expect(salida.aula).toContain('[Aula]');
    expect(s.textoPrompt()).toBe('alumno@aula:~/docs$ ');
  });
});
