import { copiaTar } from '../../engine/tar';
import { pesado } from '../../engine/orden';
import { conGente, texto } from './sistema';
import { type MissionDef, type VfsSeed, r } from './types';

const S = '/home/neo/Bodega';

/** Cuarenta copias del mismo fichero, cada una dentro de la anterior. Entre todas, doce gigas. */
const matrioska = (n: number): VfsSeed => ({ 'yo.bat': { contenido: pesado(321_536_000, 'pause\n'), dueno: 'murci' }, ...(n > 1 ? { copia: { '.': { contenido: '', dueno: 'murci' }, ...matrioska(n - 1) } } : {}) });

// Misión 11 · Mantenimiento
export const m11: MissionDef = {
  id: 'm11',
  numero: 11,
  titulo: 'Mantenimiento',
  introduccion: 'El disco del Nodo Cero está al 97 %. Averigua quién se lo ha comido, instala lo que falte, guarda copias de seguridad y aprende a apagar sin que tiemble nadie.',
  comandosNuevos: ['df', 'df -h', 'du', 'du -sh', 'uname', 'logname', 'apt-get update', 'apt-get install', 'tar', 'shutdown', 'reboot'],
  cwdInicial: S,
  baseFs: conGente(
    {
      Bodega: {
        Planos: { 'reactor.txt': texto('Núcleo: 12 voltios.'), 'escotillas.txt': texto('Proa, popa y la del gato.') },
        Musica: { 'violines.wav': pesado(48_000_000), 'jazz.wav': pesado(9_500_000) },
        'inventario.txt': texto('Cable: mucho.', 'Tornillos: siempre falta uno.'),
        'antigua.tar': copiaTar({ 'mapa.txt': texto('La cuchara está en el segundo cajón.'), 'diario.txt': texto('Día 1: todo funciona. Sospechoso.') }),
      },
    },
    { cypher: { uid: 1002 } },
    {},
    {
      home: { cypher: { 'filete.jpg': { contenido: pesado(2_300_000), dueno: 'cypher' } } },
      var: { log: {}, mail: {}, lib: { dpkg: { instalados: texto('net-tools', 'ncal', 'nano') } }, copias: { '.': { contenido: '', dueno: 'murci' }, ...matrioska(40) } },
    },
  ),
  tutorial: [
    {
      id: 'm11-t1',
      titulo: 'df',
      texto: '`df` dice cuánto disco queda. Con `-h` lo escribe para personas, en megas y gigas. Escribe `df -h`.',
      explicacion:
        'Busca la línea que acaba en `/`: es el disco de verdad. Está al **97 %**.\n\nLas demás son `tmpfs`: memoria que se usa como si fuera disco. No ocupan sitio.\n\nSin la `-h` salen bloques de 1 K, que son muchos números para muy poca información.',
      comandoSugerido: 'df -h',
      validador: { t: 'ran', patron: r`^df\s+(-h|--human-readable)(\s|$)`, salida: r`97% /$` },
    },
    {
      id: 'm11-t2',
      titulo: 'du',
      texto: '`df` mira el disco entero; `du`, **lo que ocupa cada directorio**. Escribe `du -h`.',
      explicacion:
        'Una línea por directorio, y la última es la suma de todo.\n\nPara no perderse con tantas líneas se añade la **s**, de *summarize*: solo el total. `du -sh Musica` dice lo que ocupa `Musica` y nada más.',
      comandoSugerido: 'du -h',
      validador: { t: 'ran', patron: r`^du\s+-h`, salida: r`Musica` },
    },
    {
      id: 'm11-t3',
      titulo: 'uname y logname',
      texto: 'Antes de instalar algo hay que saber qué equipo es. Prueba `uname -a`, y después `logname`.',
      explicacion:
        '`uname` a secas solo dice `Linux`. Con `-a` lo dice todo: nombre del equipo, versión del **núcleo** y tipo de procesador (`x86_64`, de 64 bits).\n\n`logname` dice con qué usuario se **inició la sesión**. Si te conviertes en root, `whoami` cambia; `logname`, no.',
      comandoSugerido: 'uname -a',
      solucion: { comandos: ['uname -a', 'logname'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Datos del sistema', t: 'ran', patron: r`^uname\s+(-a|--all)$` },
          { nombre: 'Usuario de la sesión', t: 'ran', patron: r`^logname$` },
        ],
      },
    },
    {
      id: 'm11-t4',
      titulo: 'apt-get update',
      texto: 'En Linux casi todo se instala desde un almacén oficial. Primero se pone al día **la lista** de lo que hay: `sudo apt-get update`.',
      explicacion: 'No ha instalado ni actualizado ningún programa: solo ha traído el **catálogo**. Conviene hacerlo antes de instalar, para no pedir versiones que ya no existen.',
      comandoSugerido: 'sudo apt-get update',
      validador: { t: 'ran', patron: r`^sudo\s+apt(-get)?\s+update$`, salida: 'Leyendo lista de paquetes' },
    },
    {
      id: 'm11-t5',
      titulo: 'apt-get install',
      texto: 'Instala algo imprescindible: `sudo apt-get install cowsay`. Después, pruébalo con `cowsay Muuu`.',
      explicacion:
        'Lo ha descargado, lo ha colocado en su sitio y ya es una orden más. Sin buscar en páginas raras y sin «Siguiente, Siguiente, Finalizar».\n\nCada programa va en un **paquete**. Para quitarlo se usa `remove` en lugar de `install`.',
      comandoSugerido: 'sudo apt-get install cowsay',
      solucion: { comandos: ['sudo apt-get install cowsay', 'cowsay Muuu'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Paquete instalado', t: 'fs', asserts: [{ contenido: '/var/lib/dpkg/instalados', contiene: 'cowsay' }] },
          { nombre: 'Vaca saludando', t: 'ran', patron: r`^cowsay\s`, salida: r`\(oo\)` },
        ],
      },
    },
    {
      id: 'm11-t6',
      titulo: 'tar: guardar',
      texto: '`tar` mete muchos ficheros en **uno solo**, para guardarlo o enviarlo. Escribe `tar -cvf copia.tar Planos` y mira lo que hay dentro con `tar -tvf copia.tar`.',
      explicacion:
        'Las letras se leen así:\n- **c**: crear. **t**: ver qué contiene. **x**: extraer.\n- **v**: ir contando lo que hace.\n- **f**: el nombre del fichero, que va **justo detrás**.\n\nPrimero el nombre de la copia y después lo que se guarda.',
      comandoSugerido: 'tar -cvf copia.tar Planos',
      solucion: { comandos: ['tar -cvf copia.tar Planos', 'tar -tvf copia.tar'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Copia creada', t: 'fs', asserts: [{ contenido: `${S}/copia.tar`, contiene: 'reactor.txt' }] },
          { nombre: 'Contenido a la vista', t: 'ran', patron: r`^tar\s+-?\w*t\w*\s.*copia\.tar`, salida: 'Planos/reactor.txt' },
        ],
      },
    },
    {
      id: 'm11-t7',
      titulo: 'tar: recuperar',
      texto: 'Ahora, el desastre: borra los planos con `rm -r Planos`. Y recupéralos: `tar -xvf copia.tar`.',
      explicacion:
        'Han vuelto con sus nombres, sus fechas y sus permisos. Una copia de seguridad que nunca has probado a recuperar no es una copia: es una **esperanza**.\n\nSi añades la **z**, además se comprime: `tar -czf copia.tar.gz Planos`.',
      comandoSugerido: 'tar -xvf copia.tar',
      solucion: { comandos: ['rm -r Planos', 'tar -xvf copia.tar'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Desastre provocado', t: 'ran', patron: r`^rm\s+-\w*r\w*\s+(\./)?Planos/?$` },
          { nombre: 'Planos recuperados', t: 'ran', patron: r`^tar\s+-?\w*x\w*\s.*copia\.tar` },
          { nombre: 'Todo en su sitio', t: 'fs', asserts: [{ existe: `${S}/Planos/reactor.txt` }, { existe: `${S}/Planos/escotillas.txt` }] },
        ],
      },
    },
    {
      id: 'm11-t8',
      titulo: 'shutdown',
      texto: '`shutdown` apaga. Prográmalo para dentro de diez minutos con `sudo shutdown +10`… y cancélalo antes de que el Arquitecto se entere: `sudo shutdown -c`.',
      explicacion:
        'Sin decir cuándo, espera **un minuto**, para que quien esté conectado guarde lo suyo. Para apagar sin esperar: `sudo shutdown -h now`.\n\nEn un servidor hay más gente dentro. Mira antes quién está con `who`.',
      comandoSugerido: 'sudo shutdown +10',
      solucion: { comandos: ['sudo shutdown +10', 'sudo shutdown -c'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Apagado programado', t: 'ran', patron: r`^sudo\s+shutdown\s+(-h\s+)?\+10$`, salida: 'shutdown -c' },
          { nombre: 'Apagado cancelado', t: 'ran', patron: r`^sudo\s+shutdown\s+-c$` },
        ],
      },
    },
    {
      id: 'm11-t9',
      titulo: 'reboot',
      texto: 'Mouse insiste en apagar y volver a encender. Dale el gusto: `sudo reboot`.',
      explicacion: '`reboot` reinicia **ahora mismo**, sin esperar a nadie. El contador del Arquitecto ha vuelto a cero. Mejor no se lo digas. Listo para los retos.',
      comandoSugerido: 'sudo reboot',
      validador: { t: 'fs', asserts: [{ contenido: '/run/systemd/shutdown/hecho', contiene: 'reinicio' }] },
    },
  ],
  retos: [
    {
      id: 'm11-r1',
      titulo: 'La música pesa',
      enunciado: 'Guarda en `peso.txt` lo que ocupa **en total** el directorio `Musica`, escrito para personas. Una sola línea.',
      validador: { t: 'fs', asserts: [{ contenido: `${S}/peso.txt`, regex: r`^55M\t(\./)?Musica/?\n$` }] },
      pista1: 'La orden que mide directorios, con dos letras: una para el total y otra para que ponga megas.',
      pista2: 'Escribe `du -sh Musica > peso.txt`.',
      solucion: { comandos: ['du -sh Musica > peso.txt'] },
    },
    {
      id: 'm11-r2',
      titulo: 'Caja de herramientas',
      enunciado: 'Para la próxima misión hacen falta los programas `whois` y `traceroute`. Pon al día la lista de paquetes e **instálalos**.',
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Lista al día', t: 'ran', patron: r`^sudo\s+apt(-get)?\s+update$` },
          { nombre: 'Programas instalados', t: 'fs', asserts: [{ contenido: '/var/lib/dpkg/instalados', contiene: 'whois' }, { contenido: '/var/lib/dpkg/instalados', contiene: 'traceroute' }] },
        ],
      },
      pista1: 'Dos pasos: primero el catálogo y después la instalación. Puedes pedir los dos paquetes en la misma orden.',
      pista2: 'Escribe `sudo apt-get update` y `sudo apt-get install whois traceroute`.',
      solucion: { comandos: ['sudo apt-get update', 'sudo apt-get install whois traceroute'], respuestas: ['s'] },
    },
    {
      id: 'm11-r3',
      titulo: 'Al vacío',
      enunciado: 'Haz una copia **comprimida** de `Planos` que se llame `planos.tar.gz`, y guarda en `lista.txt` lo que contiene.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Copia comprimida', t: 'fs', asserts: [{ contenido: `${S}/planos.tar.gz`, regex: r`^\u001f\u008b[\s\S]*reactor\.txt` }] },
          { nombre: 'Lista del contenido', t: 'fs', asserts: [{ contenido: `${S}/lista.txt`, contiene: 'Planos/escotillas.txt' }] },
        ],
      },
      pista1: 'Las letras de crear y de comprimir, y la del nombre al final de las tres. Para ver lo que contiene, la t.',
      pista2: 'Escribe `tar -czf planos.tar.gz Planos` y `tar -tf planos.tar.gz > lista.txt`.',
      solucion: { comandos: ['tar -czf planos.tar.gz Planos', 'tar -tf planos.tar.gz > lista.txt'] },
    },
    {
      id: 'm11-r4',
      titulo: 'Arqueología',
      enunciado: 'Hay una copia de hace meses, `antigua.tar`. Mira qué tiene y extráelo **dentro de un directorio nuevo**, `Rescate`, sin ensuciar la bodega.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Copia rescatada', t: 'fs', asserts: [{ existe: `${S}/Rescate/mapa.txt` }, { existe: `${S}/Rescate/diario.txt` }] },
          { nombre: 'Bodega limpia', t: 'fs', asserts: [{ existe: `${S}/Rescate/mapa.txt` }, { noExiste: `${S}/mapa.txt` }, { noExiste: `${S}/diario.txt` }] },
        ],
      },
      pista1: '`tar` extrae en el directorio en el que estás. Entra primero en el nuevo; la copia habrá quedado un nivel más arriba.',
      pista2: 'Escribe `mkdir Rescate`, `cd Rescate` y `tar -xvf ../antigua.tar`.',
      solucion: { comandos: ['tar -tvf antigua.tar', 'mkdir Rescate', 'cd Rescate', 'tar -xvf ../antigua.tar'] },
    },
    {
      id: 'm11-r5',
      titulo: 'Apagar con educación',
      enunciado: 'Mira **quién está conectado** y programa el apagado para dentro de **30 minutos**. Esta vez, no lo canceles.',
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Gente conectada', t: 'ran', patron: r`^who$` },
          { nombre: 'Apagado en 30 minutos', t: 'fs', asserts: [{ contenido: '/run/systemd/shutdown/scheduled', contiene: 'MINUTOS=30' }] },
        ],
      },
      pista1: 'La orden para ver quién hay es de la misión 5. Los minutos se escriben con un `+` delante.',
      pista2: 'Escribe `who` y `sudo shutdown +30`.',
      solucion: { comandos: ['who', 'sudo shutdown +30'] },
    },
    {
      id: 'm11-r6',
      titulo: 'Jefe: doce gigas de miedo',
      jefe: true,
      explorar: true,
      enunciado:
        'Alguien se ha comido el disco, y no está en tu carpeta.\n1. Guarda en `antes.txt` cómo está el disco, escrito para personas.\n2. Averigua qué directorio de `/var` ocupa **doce gigas**.\n3. Copia aquí **uno** de los ficheros que hay dentro. Uno. Alguien le tiene mucho cariño.\n4. Borra ese directorio de `/var`, entero.\n5. Guarda en `despues.txt` cómo ha quedado el disco.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Disco, antes', t: 'fs', asserts: [{ contenido: `${S}/antes.txt`, regex: r`97% /\n` }] },
          { nombre: 'Tamaños de /var', t: 'ran', patron: r`^(sudo\s+)?du\s`, salida: r`12G` },
          { nombre: 'Una copia a salvo', t: 'fs', asserts: [{ contenido: `${S}/yo.bat`, contiene: 'pause' }] },
          { nombre: 'Copias borradas', t: 'fs', asserts: [{ noExiste: '/var/copias' }, { esCarpeta: '/var/log' }] },
          { nombre: 'Disco, después', t: 'fs', asserts: [{ contenido: `${S}/despues.txt`, regex: r`4\d% /\n` }] },
        ],
      },
      pista1: 'Para comparar los directorios de `/var` de una vez, usa el comodín: `/var/*`. Lo que hay dentro no es tuyo: puedes copiarlo, pero para borrarlo necesitas a root.',
      pista2: 'Escribe `df -h > antes.txt`, `du -sh /var/*`, `cp /var/copias/yo.bat .`, `sudo rm -r /var/copias` y `df -h > despues.txt`.',
      solucion: { comandos: ['df -h > antes.txt', 'du -sh /var/*', 'cp /var/copias/yo.bat .', 'sudo rm -r /var/copias', 'df -h > despues.txt'] },
    },
  ],
};
