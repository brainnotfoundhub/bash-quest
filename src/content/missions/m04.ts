import { conCasa, texto } from './sistema';
import { type MissionDef, type VfsSeed, r } from './types';

const JPG = '\xff\xd8\xff\xe0';
const MARZO = '14/03/2026 10:15';

const NAVE_VIEJA: VfsSeed = {
  'carta.txt': { contenido: texto('Si lees esto, la nave vieja ya no existe.', 'Salva los planos.'), mtime: MARZO },
  'plano1.txt': { contenido: texto('Cubierta superior'), mtime: MARZO },
  'plano2.txt': { contenido: texto('Cubierta inferior'), mtime: MARZO },
  'plano10.txt': { contenido: texto('Sala de máquinas'), mtime: MARZO },
  'foto.jpg': { contenido: JPG, mtime: MARZO },
  Motor: { 'averia.txt': texto('Revisar la bobina.'), Piezas: { 'bobina.txt': texto('Una bobina.') } },
};

// Misión 4 · Archivos
export const m04: MissionDef = {
  id: 'm04',
  numero: 4,
  titulo: 'Archivos',
  introduccion: 'Los agentes están quemando la nave vieja. Hay que leer, copiar y poner a salvo sus ficheros antes de que no quede nada.',
  comandosNuevos: ['cat', 'more', 'touch', 'cp', 'cp -r', 'mv', 'rm', 'file', 'ls -l', 'ls -a', 'ls -al', '*', '?'],
  cwdInicial: '/home/neo/NaveVieja',
  baseFs: conCasa({ NaveVieja: NAVE_VIEJA, Refugio: {} }),
  tutorial: [
    {
      id: 'm04-t1',
      titulo: 'cat',
      texto: '`cat` enseña lo que hay escrito en un fichero. Es el `type` de Windows. Escribe `cat carta.txt`.',
      explicacion: 'Sale el contenido tal cual, sin abrir ningún editor. El nombre viene de *concatenate*: si le das varios ficheros, los enseña uno detrás de otro. Con un directorio no funciona: te dirá `Es un directorio`.',
      comandoSugerido: 'cat carta.txt',
      validador: { t: 'ran', patron: r`^cat\s`, salida: 'Salva los planos' },
    },
    {
      id: 'm04-t2',
      titulo: 'more',
      texto: 'Si el fichero es largo, `more` lo enseña por páginas. Escribe `more /etc/passwd`: con **Espacio** pasas de página, con **Enter** bajas una línea y con **q** sales.',
      explicacion: 'Abajo salía `--Más--` con el tanto por ciento que llevas leído. Ese fichero es la lista de usuarios del equipo: lo leerás a fondo en la misión 6.',
      comandoSugerido: 'more /etc/passwd',
      solucion: { comandos: ['more /etc/passwd'], respuestas: [' ', 'q'] },
      validador: { t: 'ran', patron: r`^more\s+/etc/passwd$` },
    },
    {
      id: 'm04-t3',
      titulo: 'ls -l',
      texto: '`ls` solo da nombres. Con `-l` (*long*) da todos los detalles. Escribe `ls -l`.',
      explicacion:
        'Una línea por elemento. De izquierda a derecha: **permisos**, número de enlaces, **dueño**, **grupo**, **tamaño** en bytes, **fecha** del último cambio y **nombre**.\n\nLa primera letra dice qué es: `d` es un directorio y `-`, un fichero. Los permisos los verás en la misión 8.',
      comandoSugerido: 'ls -l',
      validador: { t: 'ran', patron: r`^ls\s+-l$` },
    },
    {
      id: 'm04-t4',
      titulo: 'touch',
      texto: '`touch` crea un fichero **vacío**. Escribe `touch lista.txt`.',
      explicacion: 'Si el fichero ya existe, `touch` no borra nada: solo le pone la fecha y la hora de ahora. De ahí el nombre, «tocar».',
      comandoSugerido: 'touch lista.txt',
      validador: { t: 'fs', asserts: [{ esFichero: '/home/neo/NaveVieja/lista.txt' }] },
    },
    {
      id: 'm04-t5',
      titulo: 'cp',
      texto: '`cp` (*copy*) copia: primero el **origen** y después el **destino**. Escribe `cp carta.txt copia.txt`.',
      explicacion:
        'Ahora hay dos ficheros iguales. Si el destino es un directorio, la copia va dentro con el mismo nombre: `cp carta.txt Motor`.\n\nCuidado: si el destino ya existe, `cp` lo **sustituye sin preguntar**.',
      comandoSugerido: 'cp carta.txt copia.txt',
      validador: { t: 'fs', asserts: [{ contenido: '/home/neo/NaveVieja/copia.txt', contiene: 'Salva los planos' }] },
    },
    {
      id: 'm04-t6',
      titulo: 'cp -r',
      texto: 'Para copiar un directorio con todo lo que tiene dentro hace falta `-r`, como en `rm -r`. Escribe `cp -r Motor MotorCopia`.',
      explicacion: '`MotorCopia` tiene lo mismo que `Motor`, incluido `Piezas`. Sin `-r`, `cp` se niega: dice `omitting directory`, «me salto el directorio».',
      comandoSugerido: 'cp -r Motor MotorCopia',
      validador: { t: 'fs', asserts: [{ esFichero: '/home/neo/NaveVieja/MotorCopia/Piezas/bobina.txt' }, { esCarpeta: '/home/neo/NaveVieja/Motor' }] },
    },
    {
      id: 'm04-t7',
      titulo: 'mv: cambiar el nombre',
      texto: '`mv` (*move*) sirve para dos cosas. La primera es **cambiar el nombre**: escribe `mv copia.txt mensaje.txt`.',
      explicacion: '`copia.txt` ya no está: ahora se llama `mensaje.txt`. En Linux no hay una orden aparte para renombrar, como `ren` en Windows. Con directorios funciona igual, y sin `-r`.',
      comandoSugerido: 'mv copia.txt mensaje.txt',
      validador: { t: 'fs', asserts: [{ esFichero: '/home/neo/NaveVieja/mensaje.txt' }, { noExiste: '/home/neo/NaveVieja/copia.txt' }] },
    },
    {
      id: 'm04-t8',
      titulo: 'mv: mover',
      texto: 'La segunda es **mover**: si el destino es un directorio que existe, el fichero se va dentro. Escribe `mv mensaje.txt ../Refugio`.',
      explicacion: '`..` sube a tu carpeta personal, y desde ahí se entra en `Refugio`. A diferencia de `cp`, no queda nada en el origen.',
      comandoSugerido: 'mv mensaje.txt ../Refugio',
      validador: { t: 'fs', asserts: [{ esFichero: '/home/neo/Refugio/mensaje.txt' }, { noExiste: '/home/neo/NaveVieja/mensaje.txt' }] },
    },
    {
      id: 'm04-t9',
      titulo: 'rm',
      texto: '`rm` (*remove*) borra ficheros. Escribe `rm lista.txt`. Como antes: ni pregunta ni hay papelera.',
      explicacion: 'Ya no está. Para un fichero basta `rm`; la `-r` que aprendiste en la misión anterior solo hace falta con los directorios.',
      comandoSugerido: 'rm lista.txt',
      validador: { t: 'fs', asserts: [{ noExiste: '/home/neo/NaveVieja/lista.txt' }] },
    },
    {
      id: 'm04-t10',
      titulo: 'Comodines',
      texto:
        'Dos signos valen por muchos nombres. `*` es **cualquier texto**, también ninguno. `?` es **un solo** carácter. Escribe `ls plano*` y después `ls plano?.txt`.',
      explicacion:
        'Con `*` han salido los tres planos. Con `?` falta `plano10.txt`, porque «10» son dos caracteres.\n\nEs **bash** quien cambia el comodín por los nombres antes de lanzar la orden, así que valen con `cp`, `mv` o `rm`. Antes de borrar con uno, pruébalo con `ls`.',
      comandoSugerido: 'ls plano*',
      solucion: { comandos: ['ls plano*', 'ls plano?.txt'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Todos los planos, con *', t: 'ran', patron: r`^ls\s[^?]*\*`, salida: r`plano10\.txt` },
          { nombre: 'Los de una cifra, con ?', t: 'ran', patron: r`^ls\s[^*]*\?`, salida: r`^plano1\.txt\s+plano2\.txt$` },
        ],
      },
    },
    {
      id: 'm04-t11',
      titulo: 'file',
      texto: 'En Linux la extensión es solo parte del nombre: lo que importa es el contenido. `file` lo mira y dice qué es. Escribe `file foto.jpg carta.txt`.',
      explicacion: '`JPEG image data` es una imagen y `text`, un texto; `ASCII` y `UTF-8` son la forma de guardar las letras. Si alguien cambia la extensión para esconder un fichero, `file` no se deja engañar.',
      comandoSugerido: 'file foto.jpg carta.txt',
      validador: { t: 'ran', patron: r`^file\s`, salida: 'JPEG image data' },
    },
    {
      id: 'm04-t12',
      titulo: 'Ficheros ocultos: ls -a',
      texto: 'Un nombre que empieza por **punto** está oculto: `ls` no lo enseña. Con `-a` (*all*) sale todo. Ve a tu carpeta personal con `cd` y escribe `ls -a`.',
      explicacion:
        'Además de los ocultos salen `.`, que es el directorio en el que estás, y `..`, el de encima. Las opciones se pueden juntar: `ls -al` da los detalles de todo, ocultos incluidos. Esconder un fichero no lo protege: solo lo quita de la vista. Ahora, los retos.',
      comandoSugerido: 'ls -a',
      solucion: { comandos: ['cd', 'ls -a'] },
      validador: { t: 'ran', patron: r`^ls\s+(-a|-al|-la|-l\s+-a|-a\s+-l|--all)$`, en: '/home/neo' },
    },
  ],
  retos: [
    {
      id: 'm04-r1',
      titulo: 'Copia de seguridad',
      enunciado: 'Copia `carta.txt` al directorio `Refugio`, que está en tu carpeta personal. El original tiene que quedarse donde está.',
      validador: { t: 'fs', asserts: [{ esFichero: '/home/neo/Refugio/carta.txt' }, { esFichero: '/home/neo/NaveVieja/carta.txt' }] },
      pista1: 'Primero el origen y después el destino. `Refugio` está un nivel más arriba, o en `~/Refugio`.',
      pista2: 'Escribe `cp carta.txt ~/Refugio`.',
      solucion: { comandos: ['cp carta.txt ~/Refugio'] },
    },
    {
      id: 'm04-r2',
      titulo: 'Identidad falsa',
      setup: { home: { neo: { NaveVieja: { 'aburrido.txt': JPG, 'apuntes.jpg': texto('Clave: conejo'), 'vacio.txt': '' } } } },
      enunciado:
        'Hay tres ficheros sospechosos: `aburrido.txt`, `apuntes.jpg` y `vacio.txt`.\n1. Averigua de qué **tipo** es cada uno en realidad.\n2. A la imagen, cámbiale el nombre por `imagen.jpg`.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Tipo de aburrido.txt', t: 'out', regex: r`^aburrido\.txt: +JPEG`, ambito: 'cualquiera' },
          { nombre: 'Tipo de apuntes.jpg', t: 'out', regex: r`^apuntes\.jpg: +ASCII`, ambito: 'cualquiera' },
          { nombre: 'Tipo de vacio.txt', t: 'out', regex: r`^vacio\.txt: +empty`, ambito: 'cualquiera' },
          { nombre: 'Imagen con su nombre nuevo', t: 'fs', asserts: [{ contenido: '/home/neo/NaveVieja/imagen.jpg', igual: JPG }, { noExiste: '/home/neo/NaveVieja/aburrido.txt' }] },
        ],
      },
      pista1: 'La orden que dice el tipo acepta varios nombres. Para cambiar un nombre se usa la misma orden que para mover.',
      pista2: 'Escribe `file aburrido.txt apuntes.jpg vacio.txt` y `mv aburrido.txt imagen.jpg`.',
      solucion: { comandos: ['file aburrido.txt apuntes.jpg vacio.txt', 'mv aburrido.txt imagen.jpg'] },
    },
    {
      id: 'm04-r3',
      titulo: 'Todos los planos',
      enunciado: 'Con **una sola orden**, mueve los tres planos a `Refugio`. Lo demás se queda.',
      validador: {
        t: 'all',
        items: [
          {
            nombre: 'Los tres planos en Refugio',
            t: 'fs',
            asserts: [
              { arbolIgual: '/home/neo/Refugio', esperado: { 'plano1.txt': '', 'plano2.txt': '', 'plano10.txt': '' } },
              { noExiste: '/home/neo/NaveVieja/plano1.txt' },
              { noExiste: '/home/neo/NaveVieja/plano10.txt' },
              { existe: '/home/neo/NaveVieja/carta.txt' },
            ],
          },
          { nombre: 'Con una sola orden', t: 'ran', patron: r`^mv\s[^;]*(\*|10[^;]*1|1[^;]*10)[^;]*$` },
        ],
      },
      pista1: 'Los tres empiezan igual. Usa el comodín que vale por cualquier texto.',
      pista2: 'Escribe `mv plano* ~/Refugio`.',
      solucion: { comandos: ['mv plano* ~/Refugio'] },
    },
    {
      id: 'm04-r4',
      titulo: 'El motor entero',
      enunciado: 'Copia el directorio `Motor`, con todo lo que tiene dentro, a `Refugio`. Y en la copia, **solo en la copia**, borra `averia.txt`.',
      validador: {
        t: 'fs',
        asserts: [
          { arbolIgual: '/home/neo/Refugio', esperado: { Motor: { Piezas: { 'bobina.txt': '' } } } },
          { arbolIgual: '/home/neo/NaveVieja/Motor', esperado: { 'averia.txt': '', Piezas: { 'bobina.txt': '' } } },
        ],
      },
      pista1: 'Para copiar directorios, `cp` necesita una opción. Después, borra el fichero indicando la ruta de la copia.',
      pista2: 'Escribe `cp -r Motor ~/Refugio` y `rm ~/Refugio/Motor/averia.txt`.',
      solucion: { comandos: ['cp -r Motor ~/Refugio', 'rm ~/Refugio/Motor/averia.txt'] },
    },
    {
      id: 'm04-r5',
      titulo: 'Limpieza con pinzas',
      setup: {
        home: { neo: { NaveVieja: { 'log1.tmp': 'x', 'log2.tmp': 'x', 'log3.tmp': 'x', 'log10.tmp': texto('No borrar'), 'logo.png': '\x89PNG', 'log_final.tmp': texto('No borrar') } } },
      },
      enunciado: 'Borra `log1.tmp`, `log2.tmp` y `log3.tmp` con **una sola orden** y usando un **comodín**. Ojo: `log10.tmp`, `log_final.tmp` y `logo.png` tienen que sobrevivir.',
      validador: {
        t: 'all',
        items: [
          {
            nombre: 'Los tres registros borrados',
            t: 'fs',
            asserts: [{ noExiste: '/home/neo/NaveVieja/log1.tmp' }, { noExiste: '/home/neo/NaveVieja/log2.tmp' }, { noExiste: '/home/neo/NaveVieja/log3.tmp' }],
          },
          {
            nombre: 'Los demás, a salvo',
            t: 'fs',
            asserts: [{ existe: '/home/neo/NaveVieja/log10.tmp' }, { existe: '/home/neo/NaveVieja/log_final.tmp' }, { existe: '/home/neo/NaveVieja/logo.png' }],
          },
          { nombre: 'Una orden con comodín', t: 'ran', patron: r`^rm\s[^;]*[?*\[][^;]*$` },
        ],
      },
      pista1: '`*` se llevaría también `log10.tmp`. Necesitas el que vale por un solo carácter. Pruébalo antes con `ls`.',
      pista2: 'Escribe `rm log?.tmp`.',
      solucion: { comandos: ['ls log?.tmp', 'rm log?.tmp'] },
    },
    {
      id: 'm04-r6',
      titulo: 'Jefe: el fichero que no estaba',
      jefe: true,
      explorar: true,
      setup: {
        home: {
          neo: {
            NaveVieja: { Camarote: { 'manta.txt': texto('Una manta.'), '.diario': { contenido: texto('Ciclo 43. Sigue sin abrirme nadie.'), mtime: '30/12/2026 09:09' } }, 'ceniza1.tmp': '', 'ceniza2.tmp': '' },
          },
        },
      },
      enunciado:
        'Trinity jura que en `Camarote` hay algo más que una manta.\n1. Encuentra el fichero **oculto** y **léelo**.\n2. Guárdalo en un directorio nuevo, `Refugio/Pruebas`, como `diario.txt`, **sin** el punto. Tiene que ser una **copia**: el original se queda donde está, para que nadie sospeche.\n3. Lleva también a `Pruebas` la `carta.txt`, pero esta vez **moviéndola**.\n4. Borra los ficheros que acaban en `.tmp`.\n5. Muestra `Pruebas` con todos los **detalles**.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Fichero oculto leído', t: 'ran', patron: r`^(cat|more)\s`, salida: r`Ciclo 43` },
          {
            nombre: 'Copia sin el punto',
            t: 'fs',
            asserts: [{ contenido: '/home/neo/Refugio/Pruebas/diario.txt', contiene: 'Ciclo 43' }, { existe: '/home/neo/NaveVieja/Camarote/.diario' }],
          },
          { nombre: 'Carta movida', t: 'fs', asserts: [{ esFichero: '/home/neo/Refugio/Pruebas/carta.txt' }, { noExiste: '/home/neo/NaveVieja/carta.txt' }] },
          { nombre: 'Ni rastro de .tmp', t: 'fs', asserts: [{ noExiste: '/home/neo/NaveVieja/ceniza1.tmp' }, { noExiste: '/home/neo/NaveVieja/ceniza2.tmp' }, { existe: '/home/neo/NaveVieja/plano1.txt' }] },
          { nombre: 'Pruebas en detalle', t: 'out', regex: r`^-rw.* carta\.txt\n-rw.* diario\.txt$`, ambito: 'ultimo' },
        ],
      },
      pista1: 'Los ocultos salen con `ls -a`. Su nombre empieza por punto y hay que escribirlo con él. `cp` puede cambiar el nombre a la vez que copia: basta con poner el nuevo en el destino.',
      pista2:
        'Escribe `ls -a Camarote`, `cat Camarote/.diario`, `mkdir ~/Refugio/Pruebas`, `cp Camarote/.diario ~/Refugio/Pruebas/diario.txt`, `mv carta.txt ~/Refugio/Pruebas`, `rm *.tmp` y `ls -l ~/Refugio/Pruebas`.',
      solucion: {
        comandos: [
          'ls -a Camarote',
          'cat Camarote/.diario',
          'mkdir ~/Refugio/Pruebas',
          'cp Camarote/.diario ~/Refugio/Pruebas/diario.txt',
          'mv carta.txt ~/Refugio/Pruebas',
          'rm *.tmp',
          'ls -l ~/Refugio/Pruebas',
        ],
      },
    },
  ],
};
