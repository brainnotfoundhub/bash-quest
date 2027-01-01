import { conCasa, texto } from './sistema';
import { type MissionDef, r } from './types';

// Misión 2 · Orientación
export const m02: MissionDef = {
  id: 'm02',
  numero: 2,
  titulo: 'Orientación',
  introduccion: 'El Nodo Cero es una ciudad hundida con una sola entrada. Aprende a leer el mapa antes de alejarte.',
  comandosNuevos: ['pwd', 'ls', 'cd', 'cd ..', '/', '~'],
  cwdInicial: '/home/neo',
  baseFs: conCasa(
    {
      Documentos: { 'bitacora.txt': texto('Día 1. Hemos entrado.') },
      Descargas: {},
      Nave: { Puente: { 'mandos.txt': texto('Rumbo: el centro.') }, Motor: { 'aviso.txt': texto('No tocar.') }, 'Sala de carga': { 'cajas.txt': texto('Doce cajas.') } },
      'nota.txt': texto('Si te pierdes, vuelve a casa.'),
    },
    {
      media: { 'C:': {} },
      opt: { faro: { norte: { torre: {} }, sur: { muelle: { 'farol.txt': texto('Aquí hay luz.') }, almacen: {} } } },
      var: { log: { apt: {}, 'syslog.1': texto('Todo en calma.') }, mail: {} },
    },
  ),
  tutorial: [
    {
      id: 'm02-t0',
      titulo: 'Un solo árbol',
      informativo: true,
      texto:
        'En Windows cada disco tiene su letra: `C:`, `D:`… En Linux no hay letras. Hay **un solo árbol** de carpetas, que aquí se llaman **directorios**, y empieza en `/`, la **raíz**.\n\nTodo cuelga de ella:\n`/home` guarda las carpetas personales. La tuya es `/home/neo`.\n`/etc` guarda la configuración del sistema.\n`/bin` guarda los programas.\n`/root` es la carpeta personal del administrador.\n\nY fíjate en la barra: aquí es `/`, no `\\`.',
    },
    {
      id: 'm02-t1',
      titulo: 'pwd',
      texto: '`pwd` (*print working directory*) dice en qué directorio estás. Escríbelo.',
      explicacion:
        'Estás en `/home/neo`. Se lee desde la raíz: `/`, dentro `home` y dentro `neo`. En el prompt sale `~` porque es la abreviatura de tu carpeta personal; `pwd` la escribe entera.',
      comandoSugerido: 'pwd',
      validador: { t: 'ran', patron: r`^pwd$` },
    },
    {
      id: 'm02-t2',
      titulo: 'ls',
      texto: '`ls` (de *list*) enseña lo que hay en el directorio en el que estás. Es el `dir` de Windows. Escríbelo.',
      explicacion: 'Los **directorios** salen en azul y los ficheros, en el color normal. Con una ruta detrás, `ls` mira en otro sitio sin que te muevas: por ejemplo, `ls Nave`.',
      comandoSugerido: 'ls',
      validador: { t: 'ran', patron: r`^ls$` },
    },
    {
      id: 'm02-t3',
      titulo: 'cd',
      texto: '`cd` (*change directory*) te lleva a otro directorio. Entra en `Nave`: escribe `cd Nave`. Mira cómo cambia el prompt.',
      explicacion: '`cd` no responde nada si todo va bien: en Linux, **el silencio es buena señal**. Pero el prompt ahora dice `~/Nave`: estás en `Nave`, dentro de tu carpeta personal.',
      comandoSugerido: 'cd Nave',
      validador: { t: 'cwd', ruta: '/home/neo/Nave', ambito: 'ultimo' },
    },
    {
      id: 'm02-t4',
      titulo: 'cd ..',
      texto: 'Los dos puntos, `..`, son siempre el directorio **de encima**. Sube un nivel con `cd ..`, con un espacio en medio.',
      explicacion: 'Has vuelto a `~`. El espacio es obligatorio: en CMD vale `cd..`, pero aquí bash buscaría una orden llamada `cd..` y no la encontraría.',
      comandoSugerido: 'cd ..',
      validador: { t: 'cwd', ruta: '/home/neo', ambito: 'ultimo' },
    },
    {
      id: 'm02-t5',
      titulo: 'La raíz',
      texto: 'Vamos a la entrada de la ciudad: escribe `cd /` y mira lo que hay con `ls`.',
      explicacion:
        'Son los directorios que tiene casi cualquier Linux. Encima de `/` no hay nada: si haces `cd ..` aquí, te quedas donde estás. Desde aquí puedes mirar, pero casi nada de lo que ves es tuyo.',
      comandoSugerido: 'cd /',
      solucion: { comandos: ['cd /', 'ls'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Estar en la raíz', t: 'cwd', ruta: '/' },
          { nombre: 'Ver lo que hay', t: 'ran', patron: r`^ls(\s+/)?$`, en: '/' },
        ],
      },
    },
    {
      id: 'm02-t6',
      titulo: 'Ruta absoluta',
      texto: 'Una ruta que empieza por `/` es **absoluta**: se lee desde la raíz y vale estés donde estés. Ve directo al puente: `cd /home/neo/Nave/Puente`.',
      explicacion: 'Has bajado cuatro niveles con una orden. También valía `cd ~/Nave/Puente`, porque `~` es lo mismo que `/home/neo`. Y no olvides Tab: con `/h` y Tab, bash termina `home/`.',
      comandoSugerido: 'cd /home/neo/Nave/Puente',
      validador: { t: 'cwd', ruta: '/home/neo/Nave/Puente', ambito: 'ultimo' },
    },
    {
      id: 'm02-t7',
      titulo: 'Ruta relativa',
      texto: 'Una ruta que **no** empieza por `/` es **relativa**: parte de donde estás. `Motor` está al lado de `Puente`, así que hay que subir uno y entrar: `cd ../Motor`.',
      explicacion: '`..` te sube a `Nave` y `Motor` te baja. Para sitios cercanos, la relativa es más corta; para sitios lejanos, la absoluta es más segura.',
      comandoSugerido: 'cd ../Motor',
      validador: { t: 'cwd', ruta: '/home/neo/Nave/Motor', ambito: 'ultimo' },
    },
    {
      id: 'm02-t8',
      titulo: 'Volver a casa',
      texto: '¿Te has perdido? Escribe `cd` sin nada detrás.',
      explicacion: 'Estés donde estés, `cd` a secas te lleva a tu carpeta personal. Cuidado si vienes de Windows: allí `cd` a secas solo dice dónde estás. Aquí eso lo hace `pwd`.',
      comandoSugerido: 'cd',
      validador: { t: 'cwd', ruta: '/home/neo', ambito: 'ultimo' },
    },
    {
      id: 'm02-t9',
      titulo: 'Un error muy común',
      texto: 'Las mayúsculas también cuentan en los nombres. Escribe `cd nave`, en minúsculas.',
      explicacion: '**No existe el archivo o el directorio**: hay un `Nave`, pero ningún `nave`. En Linux podrían existir los dos a la vez y serían distintos. Ante este mensaje, mira con `ls` cómo se escribe el nombre exactamente.',
      comandoSugerido: 'cd nave',
      validador: { t: 'ran', patron: r`^cd\s+nave/?$`, salida: 'No existe el archivo o el directorio' },
    },
    {
      id: 'm02-t10',
      titulo: 'Nombres con espacios',
      texto: 'Si un nombre lleva espacios, ponlo **entre comillas**: si no, `cd` cree que son varios. Escribe `cd "Nave/Sala de carga"`.',
      explicacion: 'Sin comillas habría dicho «demasiados argumentos». Con Tab sale solo: bash pone una `\\` delante de cada espacio, que es otra forma de protegerlo. Por eso en Linux casi nadie usa espacios en los nombres. Ahora, los retos.',
      comandoSugerido: 'cd "Nave/Sala de carga"',
      validador: { t: 'cwd', ruta: '/home/neo/Nave/Sala de carga', ambito: 'ultimo' },
    },
  ],
  retos: [
    {
      id: 'm02-r1',
      titulo: '¿Dónde estoy?',
      cwd: '/opt/faro/norte',
      enunciado: 'Mouse te ha soltado en un sitio que no conoces. Haz que el sistema te diga la **ruta completa** de donde estás.',
      validador: { t: 'ran', patron: r`^pwd$` },
      pista1: 'Son tres letras: las iniciales de *print working directory*.',
      pista2: 'Escribe `pwd`.',
      solucion: { comandos: ['pwd'] },
    },
    {
      id: 'm02-r2',
      titulo: 'Mirar sin moverse',
      enunciado: 'Enseña lo que hay en `/etc` **sin salir** de tu carpeta personal.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Contenido de /etc', t: 'out', regex: r`\bhostname\b[\s\S]*\bpasswd\b`, ambito: 'cualquiera' },
          { nombre: 'Sin haber salido de casa', t: 'nunca', patron: r`^cd\s+[^~\s]` },
        ],
      },
      pista1: 'La orden que lista también acepta una ruta detrás.',
      pista2: 'Escribe `ls /etc`.',
      solucion: { comandos: ['ls /etc'] },
    },
    {
      id: 'm02-r3',
      titulo: 'Dos pisos de golpe',
      cwd: '/opt/faro/sur/muelle',
      enunciado: 'Estás en `/opt/faro/sur/muelle`. Sube **dos niveles** con una sola orden y usando una ruta **relativa**.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Estar en /opt/faro', t: 'cwd', ruta: '/opt/faro', ambito: 'ultimo' },
          { nombre: 'Con una ruta relativa', t: 'ran', patron: r`^cd\s+(\./)?\.\./\.\./?$` },
        ],
      },
      pista1: '`..` sube uno. Puedes encadenar varios con `/`.',
      pista2: 'Escribe `cd ../..`.',
      solucion: { comandos: ['cd ../..'] },
    },
    {
      id: 'm02-r4',
      titulo: 'El inventario',
      enunciado: 'Entra en `Sala de carga`, que está dentro de `Nave`, y **lista** lo que hay.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Estar en la sala de carga', t: 'cwd', ruta: '/home/neo/Nave/Sala de carga', ambito: 'ultimo' },
          { nombre: 'Lista en pantalla', t: 'ran', patron: r`^ls\b`, salida: r`cajas\.txt` },
        ],
      },
      pista1: 'El nombre tiene espacios: necesita comillas, o que lo escriba Tab.',
      pista2: 'Escribe `cd "Nave/Sala de carga"` y después `ls`.',
      solucion: { comandos: ['cd "Nave/Sala de carga"', 'ls'] },
    },
    {
      id: 'm02-r5',
      titulo: 'La luz del faro',
      explorar: true,
      cwd: '/opt/faro',
      enunciado: 'En algún directorio dentro de `/opt/faro` hay un fichero llamado `farol.txt`. Encuéntralo y **quédate** en su directorio.',
      validador: { t: 'cwd', ruta: '/opt/faro/sur/muelle', ambito: 'ultimo' },
      pista1: 'Mira con `ls` qué hay en cada directorio antes de entrar. Hay dos caminos y uno está vacío.',
      pista2: 'Está en `sur`, dentro de `muelle`. Escribe `cd /opt/faro/sur/muelle`.',
      solucion: { comandos: ['ls', 'cd sur', 'ls muelle', 'cd muelle'] },
    },
    {
      id: 'm02-r6',
      titulo: 'Jefe: la unidad que no debería estar',
      jefe: true,
      cwd: '/var/log',
      enunciado:
        'Trinity ha visto algo raro en `/media`: un directorio que imita a Windows. En este orden:\n1. Ve a la **raíz** y lista lo que hay.\n2. Ve a `/media` y lista lo que hay.\n3. Entra en el directorio sospechoso y comprueba que está **vacío**.\n4. Muestra la **ruta completa** de donde estás, como prueba.\n5. Vuelve a **casa**.',
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Raíz listada', t: 'ran', patron: r`^ls(\s+/)?$`, en: '/' },
          { nombre: '/media listado', t: 'ran', patron: r`^ls(\s+/media/?)?$`, en: '/media' },
          { nombre: 'Directorio sospechoso vacío', t: 'ran', patron: r`^ls$`, en: '/media/C:' },
          { nombre: 'Ruta de prueba', t: 'ran', patron: r`^pwd$`, en: '/media/C:' },
          { nombre: 'De vuelta en casa', t: 'cwd', ruta: '/home/neo', ambito: 'ultimo' },
        ],
      },
      pista1: 'El directorio se llama igual que el disco de Windows, con dos puntos. Aquí es un nombre como otro cualquiera: entra en él con la misma orden que en los demás.',
      pista2: 'Escribe `cd /`, `ls`, `cd media`, `ls`, `cd C:`, `ls`, `pwd` y `cd`.',
      solucion: { comandos: ['cd /', 'ls', 'cd media', 'ls', 'cd C:', 'ls', 'pwd', 'cd'] },
    },
  ],
};
