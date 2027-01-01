import { conCasa, texto } from './sistema';
import { type MissionDef, r } from './types';

// Misión 3 · Constructor
export const m03: MissionDef = {
  id: 'm03',
  numero: 3,
  titulo: 'Constructor',
  introduccion: 'La tripulación necesita un refugio dentro del Nodo Cero. Aquí las paredes se levantan con una palabra, y se caen con otra.',
  comandosNuevos: ['mkdir', 'mkdir -p', 'ls -R', 'rmdir', 'rm -r'],
  cwdInicial: '/home/neo/Taller',
  baseFs: conCasa({
    Taller: {},
    Ruinas: { Vacia: {}, Llena: { 'piedra.txt': texto('Una piedra.') }, Torre: { Planta1: { Planta2: { 'viga.txt': texto('Una viga.') } } } },
  }),
  tutorial: [
    {
      id: 'm03-t1',
      titulo: 'mkdir',
      texto: '`mkdir` (*make directory*) crea un directorio. Escribe `mkdir refugio` y compruébalo con `ls`.',
      explicacion: '`mkdir` no dice nada si todo va bien; por eso se comprueba con `ls`. Si repites la orden, te avisa de que **ya existe** y no toca nada.',
      comandoSugerido: 'mkdir refugio',
      solucion: { comandos: ['mkdir refugio', 'ls'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Directorio refugio creado', t: 'fs', asserts: [{ esCarpeta: '/home/neo/Taller/refugio' }] },
          { nombre: 'Comprobado con ls', t: 'ran', patron: r`^ls\b`, salida: 'refugio' },
        ],
      },
    },
    {
      id: 'm03-t2',
      titulo: 'Varios a la vez',
      texto: 'Con varios nombres separados por espacios crea varios directorios, uno al lado de otro. Escribe `mkdir a b c`.',
      explicacion: 'Han salido tres directorios sueltos. Por eso, si quieres **uno** que se llame `sala uno`, tienes que ponerlo entre comillas: `mkdir "sala uno"`. Sin ellas crearías `sala` y `uno`.',
      comandoSugerido: 'mkdir a b c',
      validador: { t: 'fs', asserts: [{ esCarpeta: '/home/neo/Taller/a' }, { esCarpeta: '/home/neo/Taller/b' }, { esCarpeta: '/home/neo/Taller/c' }] },
    },
    {
      id: 'm03-t3',
      titulo: 'Falta el de encima',
      texto: 'Ahora, uno dentro de otro. Escribe `mkdir base/sala/armario` y lee el error.',
      explicacion: 'No puede crear `armario` porque `base` y `sala` **no existen** todavía. En Windows, `md` crea por su cuenta los que falten. Linux solo lo hace si se lo pides, y eso es lo siguiente.',
      comandoSugerido: 'mkdir base/sala/armario',
      validador: { t: 'ran', patron: r`^mkdir\s+base/sala/armario/?$`, salida: 'No existe el archivo o el directorio' },
    },
    {
      id: 'm03-t4',
      titulo: 'mkdir -p',
      texto: 'Con la opción `-p` (de *parents*, padres) crea también los de encima que falten. Escribe `mkdir -p base/sala/armario`.',
      explicacion: 'Tres directorios con una orden: `base`, dentro `sala` y dentro `armario`. Además, con `-p` no protesta si alguno ya existía.',
      comandoSugerido: 'mkdir -p base/sala/armario',
      validador: { t: 'fs', asserts: [{ esCarpeta: '/home/neo/Taller/base/sala/armario' }] },
    },
    {
      id: 'm03-t5',
      titulo: 'ls -R',
      texto: 'Para verlo todo de una vez, `ls -R` (*recursive*) lista un directorio, lo que tiene dentro, lo que tienen esos… Escribe `ls -R base`. La R va en mayúscula.',
      explicacion: 'Cada bloque empieza con una ruta y dos puntos, y debajo está su contenido. `base/sala/armario:` sale sin nada debajo porque está vacío. Cuidado: `-r`, en minúscula, es otra opción de `ls` y hace algo distinto.',
      comandoSugerido: 'ls -R base',
      validador: { t: 'ran', patron: r`^ls\s+(-R\s+)?(\./)?base/?(\s+-R)?$`, salida: r`^base/sala/armario:$` },
    },
    {
      id: 'm03-t6',
      titulo: 'rmdir',
      texto: '`rmdir` (*remove directory*) borra un directorio **vacío**. Borra uno con `rmdir a` y después intenta `rmdir base`.',
      explicacion: '`a` se ha borrado sin más, porque estaba vacío. Con `base` ha salido `El directorio no está vacío` y no se ha borrado nada: es una protección. Si solo usas `rmdir`, es imposible perder ficheros.',
      comandoSugerido: 'rmdir a',
      solucion: { comandos: ['rmdir a', 'rmdir base'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Directorio a borrado', t: 'fs', asserts: [{ noExiste: '/home/neo/Taller/a' }] },
          { nombre: 'Intento de borrar base', t: 'ran', patron: r`^rmdir\s`, salida: 'El directorio no está vacío' },
        ],
      },
    },
    {
      id: 'm03-t7',
      titulo: 'rm -r',
      texto:
        'Para borrar un directorio **con todo lo que tiene dentro** está `rm -r`. Escribe `rm -r base`.\n\nAntes de pulsar Enter, lee la ruta dos veces: no pregunta y **no hay papelera**.',
      explicacion: '`base` ha desaparecido entero, con `sala` y `armario`, y sin preguntar. `rm` sirve para borrar y la `-r` le permite entrar en los directorios. Es la orden con más peligro de todo lo que has visto hasta ahora. A por los retos.',
      comandoSugerido: 'rm -r base',
      validador: { t: 'fs', asserts: [{ noExiste: '/home/neo/Taller/base' }] },
    },
  ],
  retos: [
    {
      id: 'm03-r1',
      titulo: 'La primera piedra',
      enunciado: 'Crea el directorio `Refugio` en `Taller`, donde estás. Con mayúscula: Switch es muy estricta con los planos.',
      validador: { t: 'fs', asserts: [{ esCarpeta: '/home/neo/Taller/Refugio' }] },
      pista1: 'La orden viene de *make directory*.',
      pista2: 'Escribe `mkdir Refugio`.',
      solucion: { comandos: ['mkdir Refugio'] },
    },
    {
      id: 'm03-r2',
      titulo: 'Tres salas y un Enter',
      enunciado: 'Con **una sola orden**, crea tres directorios en `Taller`: `Agua`, `Armas` y `Sala de mapas`.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Las tres salas, y nada más', t: 'fs', asserts: [{ arbolIgual: '/home/neo/Taller', esperado: { Agua: {}, Armas: {}, 'Sala de mapas': {} } }] },
          { nombre: 'Con una sola orden', t: 'ran', patron: r`^mkdir\b[^;&|]*\bAgua\b[^;&|]*$` },
        ],
      },
      pista1: 'Puedes dar varios nombres separados por espacios, pero el último nombre lleva espacios por dentro.',
      pista2: 'Escribe `mkdir Agua Armas "Sala de mapas"`. Si has creado alguno de más, bórralo con `rmdir`.',
      solucion: { comandos: ['mkdir Agua Armas "Sala de mapas"'] },
    },
    {
      id: 'm03-r3',
      titulo: 'Bajo tierra',
      enunciado: 'Crea la ruta `Bunker/Nivel1/Nivel2` con **una sola orden**. Ninguno de los tres existe todavía.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Ruta creada', t: 'fs', asserts: [{ esCarpeta: '/home/neo/Taller/Bunker/Nivel1/Nivel2' }] },
          { nombre: 'Con una sola orden', t: 'ran', patron: r`^mkdir\s+(-p|--parents)\s+[^;\s]*Bunker/Nivel1/Nivel2/?$` },
        ],
      },
      pista1: 'Sin una opción, la orden protesta porque faltan los de encima. Acuérdate de los padres.',
      pista2: 'Escribe `mkdir -p Bunker/Nivel1/Nivel2`.',
      solucion: { comandos: ['mkdir -p Bunker/Nivel1/Nivel2'] },
    },
    {
      id: 'm03-r4',
      titulo: 'Con cuidado',
      cwd: '/home/neo/Ruinas',
      enunciado: 'En `Ruinas`, borra el directorio `Vacia` **sin usar** `rm`: así, si te equivocas de nombre, no pierdes nada.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Vacia borrada', t: 'fs', asserts: [{ noExiste: '/home/neo/Ruinas/Vacia' }] },
          { nombre: 'Llena sigue en pie', t: 'fs', asserts: [{ existe: '/home/neo/Ruinas/Llena/piedra.txt' }] },
          { nombre: 'Sin usar rm', t: 'nunca', patron: r`(^|[;&|]\s*)rm\s` },
        ],
      },
      pista1: 'Hay una orden que solo borra directorios vacíos.',
      pista2: 'Escribe `rmdir Vacia`.',
      solucion: { comandos: ['rmdir Vacia'] },
    },
    {
      id: 'm03-r5',
      titulo: 'Demolición',
      cwd: '/home/neo/Ruinas',
      enunciado: 'La `Torre` está a punto de caerse. Mira primero **todo** lo que tiene dentro, a todos los niveles, y después bórrala entera. No toques nada más.',
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Torre revisada por dentro', t: 'out', regex: r`Planta1/Planta2:\nviga\.txt`, ambito: 'cualquiera' },
          { nombre: 'Torre borrada', t: 'fs', asserts: [{ noExiste: '/home/neo/Ruinas/Torre' }, { esCarpeta: '/home/neo/Ruinas/Vacia' }, { existe: '/home/neo/Ruinas/Llena/piedra.txt' }] },
        ],
      },
      pista1: 'Para mirar a todos los niveles, `ls` con una opción en mayúscula. Para borrar algo que no está vacío, `rm` con la misma letra en minúscula.',
      pista2: 'Escribe `ls -R Torre` y después `rm -r Torre`.',
      solucion: { comandos: ['ls -R Torre', 'rm -r Torre'] },
    },
    {
      id: 'm03-r6',
      titulo: 'Jefe: déjà vu',
      jefe: true,
      setup: { home: { neo: { Taller: { 'Nueva carpeta': {}, 'Nueva carpeta (2)': { 'Nueva carpeta': {} }, Refugio: { Cocina: {} } } } } },
      enunciado:
        'Alguien más está construyendo en tu `Taller`, y pone unos nombres horribles.\n1. Borra `Nueva carpeta` y `Nueva carpeta (2)`, que tiene algo dentro.\n2. Termina el `Refugio`. Tiene que quedar **exactamente** así, sin nada más en `Taller`:\n\n```\nRefugio\n  Cocina\n  Dormitorios\n    Norte\n    Sur\n  Sala de control\n```\n3. Enséñalo entero con una sola orden.',
      validador: {
        t: 'all',
        items: [
          {
            nombre: 'Nuevas carpetas borradas',
            t: 'fs',
            asserts: [{ noExiste: '/home/neo/Taller/Nueva carpeta' }, { noExiste: '/home/neo/Taller/Nueva carpeta (2)' }],
          },
          {
            nombre: 'Refugio según el plano',
            t: 'fs',
            asserts: [{ arbolIgual: '/home/neo/Taller', esperado: { Refugio: { Cocina: {}, Dormitorios: { Norte: {}, Sur: {} }, 'Sala de control': {} } } }],
          },
          { nombre: 'Refugio en pantalla', t: 'out', regex: r`Refugio/Dormitorios'?:\nNorte +Sur`, ambito: 'ultimo' },
        ],
      },
      pista1: 'Los espacios y los paréntesis de los nombres necesitan comillas. `Norte` y `Sur` están dentro de `Dormitorios`, que todavía no existe.',
      pista2:
        'Escribe `rm -r "Nueva carpeta" "Nueva carpeta (2)"`, `mkdir -p Refugio/Dormitorios/Norte Refugio/Dormitorios/Sur`, `mkdir "Refugio/Sala de control"` y `ls -R`.',
      solucion: {
        comandos: ['rm -r "Nueva carpeta" "Nueva carpeta (2)"', 'mkdir -p Refugio/Dormitorios/Norte Refugio/Dormitorios/Sur', 'mkdir "Refugio/Sala de control"', 'ls -R'],
      },
    },
  ],
};
