import { conGente, cuentas, texto } from './sistema';
import { type MissionDef, r } from './types';

const GENTE = {
  trinity: { uid: 1002, grupos: ['nave', 'armas'], clave: 'moto' },
  mouse: { uid: 1003, grupos: ['nave'], clave: 'hola' },
  switch: { uid: 1004, grupos: ['nave', 'puente'] },
  apoc: { uid: 1005, grupos: ['nave'] },
};
const GRUPOS = { nave: 1006, armas: 1007, puente: 1008 };

// Misión 7 · Altas y bajas
export const m07: MissionDef = {
  id: 'm07',
  numero: 7,
  titulo: 'Altas y bajas',
  introduccion: 'En el Nodo Cero nadie existe hasta que alguien lo da de alta. Hoy ese alguien eres tú: usuarios, contraseñas y grupos.',
  comandosNuevos: ['groupadd', 'useradd', '-d', '-s', '--group', 'passwd', 'adduser', 'usermod -aG', 'usermod -G', 'usermod -g', 'delgroup', 'groupdel', 'userdel -r'],
  cwdInicial: '/home/neo',
  baseFs: conGente(
    { 'tripulacion.txt': texto('Trinity', 'Mouse', 'Switch', 'Apoc') },
    GENTE,
    GRUPOS,
  ),
  tutorial: [
    {
      id: 'm07-t0',
      titulo: 'El registro',
      informativo: true,
      texto:
        'Dar de alta a alguien es **añadir su línea** en los ficheros que viste ayer: `/etc/passwd`, `/etc/group` y sus sombras. No los vas a tocar a mano: hay una orden para cada cosa.\n\nTodas necesitan ser root, así que hoy casi todo empieza por `sudo`. Acabas de escribir tu contraseña y no te la volverá a pedir.',
    },
    {
      id: 'm07-t1',
      titulo: 'groupadd',
      texto: 'Empieza por un grupo. Escribe `sudo groupadd cocina` y compruébalo con `grep cocina /etc/group`.',
      explicacion: 'La orden no ha dicho nada: en Linux, **el silencio es que ha ido bien**. El grupo ya tiene su número (GID) y, de momento, ningún miembro.',
      comandoSugerido: 'sudo groupadd cocina',
      solucion: { comandos: ['sudo groupadd cocina', 'grep cocina /etc/group'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Grupo creado', t: 'fs', asserts: [{ hayGrupo: 'cocina' }] },
          { nombre: 'Comprobado', t: 'ran', patron: r`/etc/group$`, salida: r`^cocina:x:` },
        ],
      },
    },
    {
      id: 'm07-t2',
      titulo: 'useradd',
      texto:
        '`useradd` crea un usuario con lo que le digas: `-d` es su carpeta personal y `-s`, el programa que se abre al entrar. Escribe `sudo useradd -d /home/filete -s /bin/bash filete` y mira su línea con `grep filete /etc/passwd`.',
      explicacion:
        'El usuario existe, con el siguiente UID libre. Pero `useradd` hace **lo justo**: la carpeta `/home/filete` está apuntada y **no se ha creado**, y la cuenta no tiene contraseña. Por eso tiene fama de seco.',
      comandoSugerido: 'sudo useradd -d /home/filete -s /bin/bash filete',
      solucion: { comandos: ['sudo useradd -d /home/filete -s /bin/bash filete', 'grep filete /etc/passwd'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Usuario dado de alta', t: 'fs', asserts: [{ usuario: 'filete', casa: '/home/filete', shell: '/bin/bash' }] },
          { nombre: 'Línea a la vista', t: 'ran', patron: r`/etc/passwd$`, salida: r`^filete:x:` },
        ],
      },
    },
    {
      id: 'm07-t3',
      titulo: 'useradd --group',
      texto: 'Con `--group` lo creas **ya dentro** de un grupo, que tiene que existir antes. Escribe `sudo useradd --group cocina pinche` y pregunta por él: `id pinche`.',
      explicacion: 'Tiene dos grupos: el suyo, `pinche`, que es el **principal**, y `cocina`, que es **secundario**. Se puede estar en muchos secundarios, pero solo en un principal.',
      comandoSugerido: 'sudo useradd --group cocina pinche',
      solucion: { comandos: ['sudo useradd --group cocina pinche', 'id pinche'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Pinche en la cocina', t: 'fs', asserts: [{ usuario: 'pinche', grupos: ['cocina'] }] },
          { nombre: 'Comprobado', t: 'ran', patron: r`^id\s+pinche$`, salida: r`\(cocina\)` },
        ],
      },
    },
    {
      id: 'm07-t4',
      titulo: 'passwd',
      texto: 'Una cuenta sin contraseña no puede entrar. Escribe `sudo passwd filete` y ponle `solomillo`. Te la pedirá **dos veces** y no se verá nada.',
      explicacion:
        'Ya puede iniciar sesión. Con `sudo` no te ha pedido la contraseña anterior: root no la necesita. Si escribes solo `passwd`, cambias la **tuya**, y entonces sí te la pide.',
      comandoSugerido: 'sudo passwd filete',
      solucion: { comandos: ['sudo passwd filete'], respuestas: ['solomillo', 'solomillo'] },
      validador: { t: 'fs', asserts: [{ usuario: 'filete', clave: 'solomillo' }] },
    },
    {
      id: 'm07-t5',
      titulo: 'adduser',
      texto:
        '`adduser` hace todo de una vez y te va preguntando. Escribe `sudo adduser dozer`, ponle una contraseña y pulsa **Intro** en las demás preguntas.',
      explicacion:
        'Lee lo que ha hecho: crear el usuario, su grupo, **su carpeta personal** en `/home` y ponerle contraseña. Es lo que normalmente quieres.\n\nRegla rápida: `adduser` para personas; `useradd` para cuando lo hace un programa.',
      comandoSugerido: 'sudo adduser dozer',
      solucion: { comandos: ['sudo adduser dozer'], respuestas: ['zion', 'zion', '', '', '', '', '', 's'] },
      validador: { t: 'fs', asserts: [{ usuario: 'dozer' }, { esCarpeta: '/home/dozer' }] },
    },
    {
      id: 'm07-t6',
      titulo: 'usermod -aG',
      texto: 'Mete a Dozer en la nave: `sudo usermod -aG nave dozer`. Después, `id dozer`.',
      explicacion: '`usermod` **modifica** una cuenta que ya existe. `-G` es la lista de grupos secundarios y la `a` significa **añadir** (*append*). Dozer conserva los que tenía y suma `nave`.',
      comandoSugerido: 'sudo usermod -aG nave dozer',
      solucion: { comandos: ['sudo usermod -aG nave dozer', 'id dozer'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Dozer en la nave', t: 'fs', asserts: [{ usuario: 'dozer', grupos: ['nave', 'users'] }] },
          { nombre: 'Comprobado', t: 'ran', patron: r`^id\s+dozer$`, salida: r`\(nave\)` },
        ],
      },
    },
    {
      id: 'm07-t7',
      titulo: 'usermod -G, sin la a',
      texto: 'Mira lo que pasa sin la `a`. Escribe `sudo usermod -G cocina dozer` y otra vez `id dozer`.',
      explicacion:
        'Dozer está en `cocina`… y ha **perdido** `nave` y `users`. `-G` a solas no añade: **sustituye** toda la lista. Es uno de los errores más caros de Linux: hay quien se ha sacado a sí mismo del grupo `sudo`.\n\nPara añadir, siempre `-aG`.',
      comandoSugerido: 'sudo usermod -G cocina dozer',
      solucion: { comandos: ['sudo usermod -G cocina dozer', 'id dozer'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Lista sustituida', t: 'fs', asserts: [{ usuario: 'dozer', grupos: ['cocina'], sinGrupos: ['nave'] }] },
          { nombre: 'Comprobado', t: 'ran', patron: r`^id\s+dozer$`, salida: r`\(cocina\)` },
        ],
      },
    },
    {
      id: 'm07-t8',
      titulo: 'usermod -g',
      texto: 'Con `-g` minúscula cambias el grupo **principal**. Escribe `sudo usermod -g cocina filete` y después `id filete`.',
      explicacion: 'Ahora el `gid` de `filete` es el de `cocina`. Lo que cree a partir de hoy será de ese grupo. Recuerda: **g** pequeña, el principal; **G** grande, los demás.',
      comandoSugerido: 'sudo usermod -g cocina filete',
      solucion: { comandos: ['sudo usermod -g cocina filete', 'id filete'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Grupo principal cambiado', t: 'fs', asserts: [{ usuario: 'filete', principal: 'cocina' }] },
          { nombre: 'Comprobado', t: 'ran', patron: r`^id\s+filete$`, salida: r`gid=\d+\(cocina\)` },
        ],
      },
    },
    {
      id: 'm07-t9',
      titulo: 'delgroup y groupdel',
      texto:
        'Con dos nombres, `delgroup` **saca** a un usuario de un grupo: `sudo delgroup switch puente`. El grupo se ha quedado vacío, así que bórralo: `sudo groupdel puente`.',
      explicacion:
        'Primero va el usuario y después el grupo. Switch sigue existiendo, solo ha dejado `puente`. `groupdel` ha borrado el grupo entero. Si fuera el grupo **principal** de alguien, no te dejaría.',
      comandoSugerido: 'sudo delgroup switch puente',
      solucion: { comandos: ['sudo delgroup switch puente', 'sudo groupdel puente'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Switch fuera del grupo', t: 'ran', patron: r`^sudo\s+(delgroup|deluser)\s+switch\s+puente$`, salida: 'Eliminando' },
          { nombre: 'Grupo borrado', t: 'fs', asserts: [{ noHayGrupo: 'puente' }, { usuario: 'switch' }] },
        ],
      },
    },
    {
      id: 'm07-t10',
      titulo: 'userdel -r',
      texto: 'Dozer ha cambiado de idea. `userdel` borra la cuenta y `-r` se lleva también su **carpeta personal**. Escribe `sudo userdel -r dozer`.',
      explicacion:
        'Lo del *mail spool* solo dice que Dozer no tenía buzón: no es un fallo. Sin `-r`, `/home/dozer` se habría quedado ahí, sin dueño. Y con `-r` no hay vuelta atrás. Listo para los retos.',
      comandoSugerido: 'sudo userdel -r dozer',
      validador: { t: 'fs', asserts: [{ noHayUsuario: 'dozer' }, { noExiste: '/home/dozer' }] },
    },
  ],
  retos: [
    {
      id: 'm07-r1',
      titulo: 'Zion abre sus puertas',
      enunciado: 'Crea el grupo `zion` y mete en él a `apoc`, **sin sacarlo** de la nave.',
      validador: { t: 'fs', asserts: [{ usuario: 'apoc', grupos: ['zion', 'nave'] }] },
      pista1: 'Son dos órdenes: una crea el grupo y otra modifica al usuario. En la segunda, no olvides la letra que significa «añadir».',
      pista2: 'Escribe `sudo groupadd zion` y `sudo usermod -aG zion apoc`.',
      solucion: { comandos: ['sudo groupadd zion', 'sudo usermod -aG zion apoc'] },
    },
    {
      id: 'm07-r2',
      titulo: 'El usuario filete',
      enunciado: 'Cypher insiste. Da de alta a `filete` con `useradd`: su carpeta personal será `/home/cypher`, usará `/bin/bash` y pertenecerá al grupo `nave`. Todo en **una sola orden**.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Usuario con todos sus datos', t: 'fs', asserts: [{ usuario: 'filete', casa: '/home/cypher', shell: '/bin/bash', grupos: ['nave'] }] },
          { nombre: 'Con una sola orden', t: 'nunca', patron: r`\b(usermod|adduser)\b` },
        ],
      },
      pista1: 'Son tres opciones seguidas, cada una con su valor: `-d`, `-s` y `--group`. El nombre del usuario va al final.',
      pista2: 'Escribe `sudo useradd -d /home/cypher -s /bin/bash --group nave filete`.',
      solucion: { comandos: ['sudo useradd -d /home/cypher -s /bin/bash --group nave filete'] },
    },
    {
      id: 'm07-r3',
      titulo: 'Más de cuatro letras',
      enunciado: 'La contraseña de Mouse tiene cuatro letras y todos la saben. Cámbiasela por `cuchara`.',
      validador: { t: 'fs', asserts: [{ usuario: 'mouse', clave: 'cuchara' }] },
      pista1: 'La orden se llama casi igual que el fichero de las cuentas. Como root no te pide la anterior.',
      pista2: 'Escribe `sudo passwd mouse` y, las dos veces, `cuchara`.',
      solucion: { comandos: ['sudo passwd mouse'], respuestas: ['cuchara', 'cuchara'] },
    },
    {
      id: 'm07-r4',
      titulo: 'Cambio de bando',
      enunciado: 'Trinity deja las armas: **sácala** del grupo `armas`, pero que siga en la nave. Después, borra el grupo `armas`.',
      validador: { t: 'fs', asserts: [{ usuario: 'trinity', grupos: ['nave'] }, { noHayGrupo: 'armas' }] },
      pista1: 'Hay una orden que, con dos nombres, saca a un usuario de un grupo. Otra borra el grupo.',
      pista2: 'Escribe `sudo delgroup trinity armas` y `sudo groupdel armas`.',
      solucion: { comandos: ['sudo delgroup trinity armas', 'sudo groupdel armas'] },
    },
    {
      id: 'm07-r5',
      titulo: 'Sin dejar rastro',
      enunciado: 'Un agente se coló con la cuenta `anderson` y ha llenado su carpeta de copias. Bórralo **con todo lo que tiene**.',
      setup: {
        etc: cuentas({ ...GENTE, anderson: { uid: 1009 } }, GRUPOS),
        home: { anderson: { Copias: { 'smith1.txt': texto('Yo.'), 'smith2.txt': texto('Y yo también.') } } },
      },
      validador: { t: 'fs', asserts: [{ noHayUsuario: 'anderson' }, { noExiste: '/home/anderson' }] },
      pista1: 'La orden que elimina usuarios deja su carpeta, a no ser que le añadas una opción de una letra.',
      pista2: 'Escribe `sudo userdel -r anderson`.',
      solucion: { comandos: ['sudo userdel -r anderson'] },
    },
    {
      id: 'm07-r6',
      titulo: 'Jefe: el registro de habitantes',
      jefe: true,
      explorar: true,
      enunciado:
        'Rellena el formulario entero, sin equivocarte de letra:\n1. Crea el grupo `operadores`.\n2. Da de alta a `tanque` **con su carpeta personal** en `/home/tanque` y la contraseña `operador`.\n3. Haz que `operadores` sea su grupo **principal**.\n4. Añádelo además a `nave` y a `armas`.\n5. Guarda en `tanque.txt` lo que el sistema sabe de su número y sus grupos.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Grupo operadores', t: 'fs', asserts: [{ hayGrupo: 'operadores' }] },
          { nombre: 'Tanque con su carpeta', t: 'fs', asserts: [{ usuario: 'tanque', casa: '/home/tanque' }, { esCarpeta: '/home/tanque' }] },
          { nombre: 'Contraseña puesta', t: 'fs', asserts: [{ usuario: 'tanque', clave: 'operador' }] },
          { nombre: 'Grupo principal', t: 'fs', asserts: [{ usuario: 'tanque', principal: 'operadores' }] },
          { nombre: 'En la nave y con armas', t: 'fs', asserts: [{ usuario: 'tanque', grupos: ['nave', 'armas'] }] },
          { nombre: 'Informe guardado', t: 'fs', asserts: [{ contenido: '/home/neo/tanque.txt', regex: r`^uid=\d+\(tanque\) gid=\d+\(operadores\) grupos=(?=.*\(nave\))(?=.*\(armas\))` }] },
        ],
      },
      pista1:
        'Para que tenga carpeta y contraseña de una vez, usa la orden amable, la que pregunta. Después, dos cambios con `usermod`: uno con la g pequeña y otro con la grande y su `a`. Los dos grupos van separados por una coma, sin espacios.',
      pista2:
        'Escribe `sudo groupadd operadores`, `sudo adduser tanque`, `sudo usermod -g operadores tanque`, `sudo usermod -aG nave,armas tanque` e `id tanque > tanque.txt`.',
      solucion: {
        comandos: ['sudo groupadd operadores', 'sudo adduser tanque', 'sudo usermod -g operadores tanque', 'sudo usermod -aG nave,armas tanque', 'id tanque > tanque.txt'],
        respuestas: ['operador', 'operador', '', '', '', '', '', 's'],
      },
    },
  ],
};
