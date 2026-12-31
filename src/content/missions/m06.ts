import { carpeta, conGente, texto } from './sistema';
import { type MissionDef, r } from './types';

// Misión 6 · Identidades
export const m06: MissionDef = {
  id: 'm06',
  numero: 6,
  titulo: 'Identidades',
  introduccion: 'El Arquitecto no abre a cualquiera: primero pregunta quién eres. Aprende a leer las cuentas del equipo y a pedirle permiso a root.',
  comandosNuevos: ['id', '/etc/passwd', '/etc/group', 'sudo', '/etc/shadow', '/etc/gshadow', 'su', 'sudo su', '$ y #'],
  cwdInicial: '/home/neo',
  // Aquí `sudo` sí pide la contraseña: todavía no la ha escrito nadie.
  baseFs: conGente(
    { 'leeme.txt': texto('Usuario: neo', 'Tu contraseña es conejo. No la escribas en un papel. Ni en un fichero.') },
    {},
    {},
    {
      home: { murci: carpeta({ modo: 0o750, dueno: 'murci' }, { '.nota.txt': { contenido: texto('No hago nada malo.', 'Solo espero.'), dueno: 'murci', modo: 0o600 } }) },
      run: { sudo: {} },
    },
  ),
  tutorial: [
    {
      id: 'm06-t0',
      titulo: 'Tres clases de usuarios',
      informativo: true,
      texto:
        'En Linux hay **tres clases** de usuarios, y se distinguen por su número, el **UID**:\n- **root**, el administrador. Su UID es el **0** y lo puede todo.\n- Los **usuarios del sistema**, por debajo de 1000. No son personas: los usan los servicios.\n- Los **usuarios normales**, de **1000** en adelante. Como tú.\n\nEn Windows, el administrador es una persona con más permisos. Aquí, root es otra cuenta distinta.',
    },
    {
      id: 'm06-t1',
      titulo: 'id',
      texto: '`id` dice quién eres para el sistema: tu número y tus grupos. Escribe `id`.',
      explicacion:
        '`uid` es tu número, el **1001**. `gid` es el de tu **grupo principal**, que se llama igual que tú. Después van todos tus grupos. Quédate con uno: **sudo**. Estar ahí te deja pedir cosas como administrador.\n\nCon un nombre detrás, como `id root`, te habla de otro usuario.',
      comandoSugerido: 'id',
      validador: { t: 'ran', patron: r`^id(\s+neo)?$`, salida: r`^uid=1001\(neo\)` },
    },
    {
      id: 'm06-t2',
      titulo: '/etc/passwd',
      texto: 'Todas las cuentas están en un fichero de texto. Escribe `cat /etc/passwd`.',
      explicacion:
        'Hay una línea por usuario, con **siete** campos separados por `:`\n\n`neo:x:1001:1001:Neo,,,:/home/neo:/bin/bash`\n\n1. Nombre\n2. Contraseña: una `x`, porque está guardada en otro sitio\n3. UID\n4. Número de su grupo principal\n5. Descripción\n6. Carpeta personal\n7. Programa que se abre al entrar\n\nLos que acaban en `nologin` no pueden iniciar sesión.',
      comandoSugerido: 'cat /etc/passwd',
      validador: { t: 'ran', patron: r`^(sudo\s+)?(cat|more|grep)\s.*/?etc/passwd$`, salida: r`^neo:x:1001` },
    },
    {
      id: 'm06-t3',
      titulo: '/etc/group',
      texto: 'Los grupos tienen su propio fichero. Busca los que hablan de ti: `grep neo /etc/group`.',
      explicacion:
        'Aquí los campos son **cuatro**: nombre del grupo, contraseña, número (**GID**) y **miembros**, separados por comas.\n\nEn tu propio grupo, `neo`, la lista está vacía: el sistema ya sabe que es tu grupo principal por `/etc/passwd`.',
      comandoSugerido: 'grep neo /etc/group',
      validador: { t: 'ran', patron: r`^(cat|more|grep)\s.*/etc/group$`, salida: r`^sudo:x:27:neo$` },
    },
    {
      id: 'm06-t4',
      titulo: '/etc/shadow y sudo',
      texto:
        'Las contraseñas están en `/etc/shadow`. Prueba con `cat /etc/shadow`. Cuando te diga que no, pídelo como root: `sudo cat /etc/shadow`.\n\nTe pedirá **tu** contraseña, que es `conejo`. Mientras la escribes no se ve nada: es normal.',
      explicacion:
        '`sudo` ejecuta **una orden** como root y comprueba que eres tú. Durante un rato no te la vuelve a pedir.\n\nEl segundo campo es la contraseña **cifrada**: ni root puede leerla. Un `*` o un `!` significan que esa cuenta no tiene ninguna. Mira la primera línea: en Ubuntu, root **no tiene contraseña**.',
      comandoSugerido: 'sudo cat /etc/shadow',
      solucion: { comandos: ['cat /etc/shadow', 'sudo cat /etc/shadow'], respuestas: ['conejo'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Intentado sin permiso', t: 'ran', patron: r`^(cat|more|grep)\s.*/etc/shadow$`, salida: 'Permiso denegado' },
          { nombre: 'Leído como root', t: 'ran', patron: r`^sudo\s+(cat|more|grep)\s.*/etc/shadow$`, salida: r`^neo:\$y\$` },
        ],
      },
    },
    {
      id: 'm06-t5',
      titulo: '/etc/gshadow',
      texto: 'Cada fichero tiene su sombra. La de los grupos es `/etc/gshadow`. Busca en ella el grupo sudo: `sudo grep sudo /etc/gshadow`.',
      explicacion: 'Guarda las contraseñas de los **grupos**, que casi nunca se usan: por eso hay un `*`. Con esto ya conoces los cuatro ficheros: `passwd` y `group` los puede leer cualquiera; `shadow` y `gshadow`, solo root.',
      comandoSugerido: 'sudo grep sudo /etc/gshadow',
      solucion: { comandos: ['sudo grep sudo /etc/gshadow'], respuestas: ['conejo'] },
      validador: { t: 'ran', patron: r`^sudo\s+(cat|more|grep)\s.*/etc/gshadow$`, salida: r`^sudo:\*::neo$` },
    },
    {
      id: 'm06-t6',
      titulo: 'su',
      texto: '`su` cambia de usuario. Si no dices a cuál, a root. Escribe `su` y, como contraseña, lo que quieras.',
      explicacion:
        'No ha funcionado, y es lo correcto. `sudo` pide **tu** contraseña; `su` pide **la del otro usuario**. Y root no tiene ninguna, así que ninguna vale.\n\nCon otra persona sí serviría: `su trinity`, si supieras la suya.',
      comandoSugerido: 'su',
      solucion: { comandos: ['su'], respuestas: ['cuchara'] },
      validador: { t: 'ran', patron: r`^su(\s+(-\s*)?root)?$`, salida: 'autenticación' },
    },
    {
      id: 'm06-t7',
      titulo: 'sudo su',
      texto: 'Si vas a hacer muchas cosas como root, puedes **convertirte** en root un rato. Escribe `sudo su`, mira bien el prompt y pregunta `whoami`.',
      explicacion:
        'El prompt ha cambiado dos veces: ahora dice **root** y termina en `#` en vez de en `$`. Esa almohadilla es un aviso: aquí nadie te va a preguntar si estás seguro.\n\n`$` es un usuario normal. `#` es root.',
      comandoSugerido: 'sudo su',
      solucion: { comandos: ['sudo su', 'whoami'], respuestas: ['conejo'] },
      validador: { t: 'ran', patron: r`^whoami$`, salida: r`^root$` },
    },
    {
      id: 'm06-t8',
      titulo: 'exit',
      texto: 'Vuelve a ser Neo cuanto antes: escribe `exit`.',
      explicacion: 'Has vuelto al terminal de antes, con el `$`. Costumbre de administrador: usa `sudo` delante de cada orden y deja `sudo su` para cuando no haya otra. Listo para los retos.',
      comandoSugerido: 'exit',
      validador: { t: 'ran', patron: r`^exit$`, en: '/home/neo' },
    },
  ],
  retos: [
    {
      id: 'm06-r1',
      titulo: 'Identifíquese',
      enunciado: 'El Arquitecto quiere tu ficha, y **solo** la tuya. Haz que en pantalla salga únicamente tu línea de `/etc/passwd`.',
      validador: { t: 'out', regex: r`^neo:x:1001:1001:Neo,,,:/home/neo:/bin/bash\n(?![\s\S])`, ambito: 'ultimo' },
      pista1: 'Hay una orden que enseña solo las líneas que contienen un texto. La aprendiste en la misión 5.',
      pista2: 'Escribe `grep neo /etc/passwd`.',
      solucion: { comandos: ['grep neo /etc/passwd'] },
    },
    {
      id: 'm06-r2',
      titulo: 'Con nombre y con cerrojo',
      enunciado: 'Averigua qué UID tiene el usuario `sshd` y guárdalo, solo el número, en `uid.txt`, en tu carpeta personal.',
      validador: { t: 'fs', asserts: [{ contenido: '/home/neo/uid.txt', lineas: ['105'] }] },
      pista1: 'Hay una orden que da el número de cualquier usuario si le dices su nombre. Después, `echo` y una flecha.',
      pista2: 'Escribe `id sshd` y luego `echo 105 > uid.txt`.',
      solucion: { comandos: ['id sshd', 'echo 105 > uid.txt'] },
    },
    {
      id: 'm06-r3',
      titulo: 'La sombra de Neo',
      enunciado: 'Guarda en `sombra.txt` **tu** línea de `/etc/shadow`. Solo la tuya: las demás no son asunto tuyo.',
      validador: { t: 'fs', asserts: [{ contenido: '/home/neo/sombra.txt', regex: r`^neo:\$y\$[^\n]*\n$` }] },
      pista1: 'Ese fichero solo lo lee root. Pídelo con educación y manda la salida a un fichero.',
      pista2: 'Escribe `sudo grep neo /etc/shadow > sombra.txt`. La contraseña es `conejo`.',
      solucion: { comandos: ['sudo grep neo /etc/shadow > sombra.txt'], respuestas: ['conejo'] },
    },
    {
      id: 'm06-r4',
      titulo: 'Cinco minutos de root',
      enunciado: 'Conviértete en **root**, crea un fichero vacío `/root/visita.txt` y **vuelve a ser Neo**. Fíjate en el prompt a la ida y a la vuelta.',
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Convertido en root', t: 'prompt', igual: 'root@nave:/home/neo# ' },
          { nombre: 'Fichero de root', t: 'fs', asserts: [{ permisos: '/root/visita.txt', dueno: 'root' }] },
          { nombre: 'Neo de nuevo', t: 'prompt', igual: 'neo@nave:~$ ' },
        ],
      },
      pista1: 'Para convertirte, `sudo` y `su` van juntos. Para crear un fichero vacío, `touch`. Para volver, la misma orden que cierra un terminal.',
      pista2: 'Escribe `sudo su`, `touch /root/visita.txt` y `exit`.',
      solucion: { comandos: ['sudo su', 'touch /root/visita.txt', 'exit'], respuestas: ['conejo'] },
    },
    {
      id: 'm06-r5',
      titulo: 'Solo personas',
      enunciado: 'La mayoría de las cuentas son de servicios y no pueden iniciar sesión. Guarda en `personas.txt` las líneas de `/etc/passwd` de quienes entran con `/bin/bash`. Tienen que salir **tres**.',
      validador: { t: 'fs', asserts: [{ contenido: '/home/neo/personas.txt', regex: r`^root:x:0:[^\n]*\nmurci:x:1000:[^\n]*\nneo:x:1001:[^\n]*\n$` }] },
      pista1: 'El último campo dice qué programa se abre al entrar. Busca ese texto.',
      pista2: 'Escribe `grep /bin/bash /etc/passwd > personas.txt`.',
      solucion: { comandos: ['grep /bin/bash /etc/passwd > personas.txt'] },
    },
    {
      id: 'm06-r6',
      titulo: 'Jefe: una de más',
      jefe: true,
      explorar: true,
      enunciado:
        'En la lista había una cuenta que nadie de la tripulación reconoce: `murci`. Averigua quién es.\n1. Muestra su **UID y sus grupos**.\n2. Guarda en `informe.txt` su línea de `/etc/passwd` y, **debajo**, la de `/etc/shadow`.\n3. Mira **todo** lo que hay en su carpeta personal, también lo oculto.\n4. Lee la nota que esconde.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Número y grupos de murci', t: 'ran', patron: r`^(sudo\s+)?id\s+murci$`, salida: r`^uid=1000\(murci\)` },
          { nombre: 'Informe con las dos líneas', t: 'fs', asserts: [{ contenido: '/home/neo/informe.txt', regex: r`^murci:x:1000:1000:[^\n]*\nmurci:!:[^\n]*\n$` }] },
          { nombre: 'Carpeta al descubierto', t: 'out', regex: r`\.nota\.txt`, ambito: 'cualquiera' },
          { nombre: 'Nota leída', t: 'out', contiene: 'Solo espero.', ambito: 'cualquiera' },
        ],
      },
      pista1:
        'Su carpeta es `/home/murci` y no te deja entrar: todo lo que hagas allí necesita `sudo`. Para ver lo oculto, `ls` con `-a`. En el informe, la segunda línea se añade con dos flechas.',
      pista2:
        'Escribe `id murci`, `grep murci /etc/passwd > informe.txt`, `sudo grep murci /etc/shadow >> informe.txt`, `sudo ls -a /home/murci` y `sudo cat /home/murci/.nota.txt`.',
      solucion: {
        comandos: ['id murci', 'grep murci /etc/passwd > informe.txt', 'sudo grep murci /etc/shadow >> informe.txt', 'sudo ls -a /home/murci', 'sudo cat /home/murci/.nota.txt'],
        respuestas: ['conejo'],
      },
    },
  ],
};
