import { type Transparencias, consola, dos, nota, piezas, pregunta, rotulo, tarjetas } from './tipos';

export const t06: Transparencias = {
  mision: 6,
  objetivo: 'Hoy aprendéis quién es quién en Linux y a pedir permiso de administrador.',
  notasPortada: 'Pregunta para empezar: ¿en cuántos sitios habéis escrito hoy un usuario y una contraseña? ¿Y qué pasaría si cualquiera pudiera leer esa lista?',
  diapos: [
    {
      titulo: 'Tres clases de usuarios',
      cuerpo: [
        tarjetas(['UID 0', 'root', 'El administrador. Lo puede todo'], ['UID 1 a 999', 'Del sistema', 'Los usan los servicios, no las personas'], ['UID 1000 o más', 'Normales', 'Tú y tus compañeros']),
        consola('neo@nave:~$ id', 'uid=1001(neo) gid=1001(neo) grupos=1001(neo),4(adm),27(sudo),100(users)'),
      ],
      notas: 'Para el sistema no eres un nombre: eres un número.\n\nPide que busquen en la salida el grupo **sudo**. Quien está ahí puede actuar como administrador.',
    },
    {
      titulo: '/etc/passwd',
      cuerpo: [
        piezas(['neo', 'orden', 'Nombre'], ['x', 'opcion', 'Clave', 'está en otro sitio'], ['1001', 'texto', 'UID'], ['1001', 'texto', 'GID'], ['Neo,,,', 'opcion', 'Descripción'], ['/home/neo', 'ruta', 'Carpeta'], ['/bin/bash', 'orden', 'Shell']),
        consola('neo@nave:~$ grep neo /etc/passwd', 'neo:x:1001:1001:Neo,,,:/home/neo:/bin/bash'),
      ],
      notas: 'Son **siete** campos. El documento de clase dice seis: se dejó uno, la **carpeta personal**.\n\nA pesar del nombre, aquí ya no hay contraseñas.',
    },
    {
      titulo: 'Grupos y sombras',
      cuerpo: [
        tarjetas(['/etc/group', 'Los grupos', 'Nombre, clave, GID y miembros'], ['/etc/shadow', 'Claves de usuarios', 'Cifradas. Solo las lee root'], ['/etc/gshadow', 'Claves de grupos', 'Igual, para los grupos']),
        consola('neo@nave:~$ cat /etc/shadow', 'cat: /etc/shadow: Permiso denegado'),
      ],
      notas: 'Las contraseñas no se guardan: se guarda su **cifrado**, que no se puede deshacer. Por eso, si la olvidas, nadie te la puede decir; solo cambiarla.',
    },
    {
      titulo: 'sudo y su',
      cuerpo: [
        dos(
          rotulo('sudo: una orden como root', tarjetas(['sudo cat /etc/shadow', 'Pide TU contraseña', 'Al terminar, vuelves a ser tú'])),
          rotulo('su: cambiar de usuario', tarjetas(['su trinity', 'Pide la contraseña DEL OTRO', 'Se vuelve con exit'])),
        ),
        pregunta('En Ubuntu, `su` a secas falla siempre. ¿Por qué?', 'Porque root no tiene contraseña. Se entra con `sudo su`.'),
      ],
      notas: 'Al escribir la contraseña **no se ve nada**, ni asteriscos. Avisa antes: es la duda número uno de la sesión.\n\nLa contraseña de Neo en el juego es `conejo`.',
    },
    {
      titulo: 'Mira el final del prompt',
      cuerpo: [
        tarjetas(['neo@nave:~$', 'Un usuario normal', 'El sistema te frena si te equivocas'], ['root@nave:/home/neo#', 'root', 'Nadie te va a frenar']),
        nota('Con `#`, lee la orden **dos veces** antes de pulsar Intro.'),
      ],
      notas: 'Regla de oficio: se es root el menor tiempo posible. Por eso `sudo` para una orden es mejor que `sudo su` para toda la tarde.',
    },
  ],
  ordenes: {
    id: 'Tu número y tus grupos',
    '/etc/passwd': 'La lista de usuarios',
    '/etc/group': 'La lista de grupos',
    sudo: 'Una orden como root',
    '/etc/shadow': 'Contraseñas cifradas de usuarios',
    '/etc/gshadow': 'Contraseñas cifradas de grupos',
    su: 'Cambia de usuario',
    'sudo su': 'Abre una sesión de root',
    '$ y #': 'Usuario normal y root',
  },
  repaso: [
    ['Queréis saber en qué grupos está murci', 'id murci'],
    ['Queréis solo la línea de root en la lista de usuarios', 'grep root /etc/passwd'],
    ['Queréis leer las contraseñas cifradas', 'sudo cat /etc/shadow'],
    ['Queréis trabajar un rato como root', 'sudo su'],
    ['Queréis dejar de ser root', 'exit'],
  ],
};
