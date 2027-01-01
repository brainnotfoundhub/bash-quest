// Retos extra: uno por misión, con el id de la misión como clave. Más difíciles, sin tutorial ni pistas.

import { texto } from './sistema';
import { type ExtraDef, r } from './types';

export const EXTRAS: Record<string, ExtraDef> = {
  m01: {
    id: 'm01-extra',
    titulo: 'La firma',
    reloj: '05/04/2027 09:09',
    enunciado:
      'Con **una sola línea**, deja en pantalla exactamente esto. La segunda línea es la fecha y la hora del equipo, y no vale escribirlas a mano:\n\n```\nNeo; despierta\n05-04-2027 09:09\n```',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Las dos líneas exactas', t: 'out', regex: r`^Neo; despierta\n05-04-2027 09:09$`, ambito: 'cualquiera' },
        { nombre: 'Con la hora del equipo', t: 'ran', patron: r`^(?!.*2027).*\bdate\b`, salida: r`^Neo; despierta\n05-04-2027 09:09$` },
      ],
    },
    solucion: { comandos: ['echo "Neo; despierta" ; date "+%d-%m-%Y %H:%M"'] },
  },
  m02: {
    id: 'm02-extra',
    titulo: 'A ciegas',
    cwd: '/opt/faro/sur/muelle',
    enunciado:
      'Los agentes vigilan las rutas que empiezan por `/` y por `~`. Desde donde estás, llega a `/home/neo/Nave/Sala de carga` con **una sola** orden `cd` y **una ruta relativa**. Después, enseña lo que hay en `/home/neo/Nave/Puente` sin moverte y también con ruta relativa.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'En la sala de carga de un salto', t: 'ran', patron: r`^cd\s+["']?\.\.`, en: '/home/neo/Nave/Sala de carga' },
        { nombre: 'Puente listado desde allí', t: 'ran', patron: r`^ls\s+["']?\.\./Puente/?["']?$`, en: '/home/neo/Nave/Sala de carga', salida: r`mandos\.txt` },
        { nombre: 'Un solo cd', t: 'nunca', patron: r`(cd\s.*;.*cd\s|^cd\s*$|^cd\s+["']?(/|~|-|\.\./?["']?$|\.\./\.\./?["']?$))` },
      ],
    },
    solucion: { comandos: ['cd "../../../../home/neo/Nave/Sala de carga"', 'ls ../Puente'] },
  },
  m03: {
    id: 'm03-extra',
    titulo: 'El arquitecto impaciente',
    enunciado:
      'Construye esto dentro de `Taller` con **una sola orden** `mkdir`:\n\n```\nZion\n  Muelle\n    Grua 1\n    Grua 2\n  Templo\n```',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Zion según el plano', t: 'fs', asserts: [{ arbolIgual: '/home/neo/Taller', esperado: { Zion: { Muelle: { 'Grua 1': {}, 'Grua 2': {} }, Templo: {} } } }] },
        { nombre: 'Con una sola orden', t: 'ran', patron: r`^mkdir\s(?=[^;&|]*Grua\\? 1)(?=[^;&|]*Grua\\? 2)(?=[^;&|]*Templo)[^;&|]*$` },
      ],
    },
    solucion: { comandos: ['mkdir -p "Zion/Muelle/Grua 1" "Zion/Muelle/Grua 2" Zion/Templo'] },
  },
  m04: {
    id: 'm04-extra',
    titulo: 'Doble fondo',
    explorar: true,
    setup: {
      home: {
        neo: {
          NaveVieja: {
            'nota1.txt': 'x',
            'nota2.txt': 'x',
            'nota12.txt': 'x',
            'Nota3.txt': 'x',
            '.nota4.txt': texto('Aquí no'),
            '.caja': { '.fondo': { 'llave.dat': texto('La cuchara no existe'), 'ruido.dat': '\x89PNG' } },
          },
        },
      },
    },
    enunciado:
      'En la nave vieja hay una caja con doble fondo, y dentro, dos ficheros `.dat`.\n1. Averigua cuál de los dos es un **texto** y cópialo a `Refugio` como `llave.txt`.\n2. Mueve a `Refugio`, con **una sola orden** y un comodín, los ficheros `nota1.txt` y `nota2.txt`, y ninguno más.\n3. Borra la caja entera.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Tipo de los .dat averiguado', t: 'ran', patron: r`^file\s`, salida: r`PNG image` },
        { nombre: 'Refugio con lo justo', t: 'fs', asserts: [{ arbolIgual: '/home/neo/Refugio', esperado: { 'llave.txt': '', 'nota1.txt': '', 'nota2.txt': '' } }, { contenido: '/home/neo/Refugio/llave.txt', contiene: 'cuchara' }] },
        { nombre: 'Notas de una vez y con comodín', t: 'ran', patron: r`^mv\s[^;]*[?*\[]` },
        {
          nombre: 'Caja borrada y lo demás a salvo',
          t: 'fs',
          asserts: [{ noExiste: '/home/neo/NaveVieja/.caja' }, { existe: '/home/neo/NaveVieja/nota12.txt' }, { existe: '/home/neo/NaveVieja/Nota3.txt' }, { existe: '/home/neo/NaveVieja/.nota4.txt' }],
        },
      ],
    },
    solucion: { comandos: ['ls -a', 'ls -a .caja', 'file .caja/.fondo/*', 'cp .caja/.fondo/llave.dat ~/Refugio/llave.txt', 'mv nota?.txt ~/Refugio', 'rm -r .caja'] },
  },
  m05: {
    id: 'm05-extra',
    titulo: 'La línea perfecta',
    enunciado:
      'Con **una sola línea y sin usar `;`**, guarda en `mouse.txt` las conexiones de Mouse del **30/12** y del **29/12** que digan `entrada`, ordenadas. Ninguna otra puede colarse, y no vale crear ficheros intermedios.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'mouse.txt correcto', t: 'fs', asserts: [{ contenido: '/home/neo/Registros/mouse.txt', regex: r`^29/12 \d\d:\d\d puesto3 Mouse entrada\n30/12 \d\d:\d\d puesto3 Mouse entrada\s*$` }] },
        { nombre: 'Con una sola línea', t: 'ran', patron: r`^[^;>]*\|[^;>]*>\s*\S*mouse\.txt$` },
        { nombre: 'Sin ficheros de más', t: 'fs', asserts: [{ arbolIgual: '/home/neo/Registros', esperado: { 'tripulacion.txt': '', 'registro.txt': '', 'avisos.txt': '', 'mouse.txt': '' } }] },
      ],
    },
    solucion: { comandos: ['grep Mouse registro.txt | grep entrada | grep "[23][90]/12" | sort > mouse.txt'] },
  },
};
