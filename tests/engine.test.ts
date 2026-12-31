import { describe, expect, it } from 'vitest';
import { SalidaCapturada, Shell, Vfs, deserializarVfs, formatearRuta, politicaDeMision, resolverRuta, rutaAbsoluta, serializarVfs } from '../src/engine';

const ruta = rutaAbsoluta;

describe('frontera del motor', () => {
  it('rutas: relativas, `..` y raíz', () => {
    const en = (t: string) => formatearRuta(resolverRuta(t, ruta('/home/neo')));
    expect(['x', '../otro/', '/etc//a/./b', '../../../..', '.'].map(en)).toEqual(['/home/neo/x', '/home/otro', '/etc/a/b', '/', '/home/neo']);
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
  it('prompt, permisos y avisos del simulador', async () => {
    const s = new Shell({ vfs: new Vfs({ home: { neo: { docs: {} } }, root: {}, etc: { shadow: 'x' } }), cwdInicial: '/home/neo/docs', politica: politicaDeMision(4) });
    const di = async (linea: string) => {
      const salida = new SalidaCapturada();
      return { ...(await s.ejecutar(linea, { salida })), ...salida };
    };
    expect(s.textoPrompt()).toBe('neo@nave:~/docs$ ');
    expect((await di('cat /etc/shadow')).texto).toBe('cat: /etc/shadow: Permiso denegado\n');
    expect(await di('chmod 777 /')).toMatchObject({ codigos: ['NO_APRENDIDO'], stderr: '', aula: '[Aula] «chmod» se aprende más adelante.\n' });
    expect(await di('vim x')).toMatchObject({ codigos: ['FUERA_DE_AULA'] });
    expect((await di('ls -k')).codigos).toEqual(['FUERA_DE_AULA']);
    expect((await di('rm -r /')).texto).toContain('es peligroso operar recursivamente');
    expect((await di('rm -rf /* ; ls /')).texto).toMatch(/etc\nhome\nroot|etc {2}home {2}root/);
    expect((await di('echo $HOME "$USER" \'$USER\' | cat')).texto).toBe('/home/neo neo $USER\n');
  });
  it('nadie se queda sin carpeta si borra aquella en la que está', async () => {
    const s = new Shell({ vfs: new Vfs({ home: { neo: { a: { b: {} } } } }), cwdInicial: '/home/neo/a/b' });
    const salida = new SalidaCapturada();
    await s.ejecutar('rm -r ../../a ; ls ; touch x ; cd ; pwd', { salida });
    expect(salida.texto).toBe("touch: no se puede efectuar `touch' sobre 'x': No existe el archivo o el directorio\n/home/neo\n");
  });
  it('`x=$?` guarda el código anterior y no el de la asignación', async () => {
    const s = new Shell({ vfs: new Vfs({ home: { neo: {} } }), cwdInicial: '/home/neo' });
    const salida = new SalidaCapturada();
    await s.ejecutar('false ; c=$? ; echo $c ; x=$(false) ; echo $?', { salida });
    expect(salida.texto).toBe('1\n1\n');
  });
});
