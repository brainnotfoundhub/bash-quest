import { type Transparencias, consola, dos, nota, piezas, pregunta, rotulo, tarjetas } from './tipos';

export const t07: Transparencias = {
  mision: 7,
  objetivo: 'Hoy aprendéis a dar de alta, cambiar y borrar usuarios y grupos.',
  notasPortada: 'Pregunta para empezar: en el instituto entran 200 alumnos nuevos cada curso. ¿Cómo les daríais permisos? ¿Uno a uno?',
  diapos: [
    {
      titulo: 'Dos maneras de dar de alta',
      cuerpo: [
        dos(
          rotulo('useradd: seca', tarjetas(['sudo useradd -d /home/filete -s /bin/bash filete', 'Todo en opciones', 'Sin carpeta creada y sin contraseña'])),
          rotulo('adduser: amable', tarjetas(['sudo adduser dozer', 'Va preguntando', 'Crea la carpeta y pide la contraseña'])),
        ),
        pregunta('¿Cuál usaríais para crear 200 cuentas?', '`useradd`, en un programa: no pregunta nada.'),
      ],
      notas: '`-d` es solo la **carpeta**. El documento dice que también sirve para la contraseña, y no: la contraseña se pone con `passwd`.',
    },
    {
      titulo: 'Las opciones de useradd',
      cuerpo: [
        piezas(['sudo useradd', 'orden', 'Dar de alta'], ['-d /home/filete', 'ruta', 'Carpeta'], ['-s /bin/bash', 'opcion', 'Shell'], ['--group nave', 'opcion', 'Grupo'], ['filete', 'texto', 'Nombre', 'siempre al final']),
        consola('neo@nave:~$ sudo useradd -d /home/filete -s /bin/bash --group nave filete', 'neo@nave:~$ id filete', 'uid=1006(filete) gid=1009(filete) grupos=1009(filete),1006(nave)'),
      ],
      notas: 'No ha contestado nada: en Linux, **el silencio es buena señal**. Se comprueba con `id`.',
    },
    {
      titulo: 'Un grupo, muchas personas',
      cuerpo: [
        consola('neo@nave:~$ sudo groupadd cocina', 'neo@nave:~$ sudo usermod -aG cocina mouse', 'neo@nave:~$ id mouse', 'uid=1003(mouse) gid=1003(mouse) grupos=1003(mouse),1006(nave),1009(cocina)'),
        nota('Se da permiso **al grupo**, y se mete a la gente en él.'),
      ],
      notas: 'Cada usuario tiene **un** grupo principal y los secundarios que haga falta.',
    },
    {
      titulo: 'La a que te salva',
      cuerpo: [
        consola('neo@nave:~$ id trinity', '…,1006(nave),1007(armas)', 'neo@nave:~$ sudo usermod -G puente trinity', 'neo@nave:~$ id trinity', 'uid=1002(trinity) gid=1002(trinity) grupos=1002(trinity),1008(puente)'),
        nota('`-G` **sustituye**. `-aG` **añade**.'),
      ],
      notas: 'El documento dice que `-G` añade un grupo. En realidad cambia **toda** la lista. Más de un administrador se ha sacado a sí mismo del grupo sudo así.\n\nAntes del segundo `id`, pregunta en qué grupos creen que está Trinity.',
    },
    {
      titulo: 'Dar de baja',
      cuerpo: [
        tarjetas(['sudo delgroup switch puente', 'Sacar de un grupo'], ['sudo groupdel puente', 'Borrar el grupo'], ['sudo userdel -r mouse', 'Borrar al usuario', 'Con -r, también su carpeta']),
        pregunta('Se va un compañero. ¿Borraríais su carpeta en el momento?', 'Mejor no: puede tener trabajo de todos. Primero se mira y se copia.'),
      ],
      notas: '`userdel` sin `-r` deja la carpeta sin dueño con nombre: al hacer `ls -l` se ve solo un número.',
    },
  ],
  ordenes: {
    groupadd: 'Crea un grupo',
    useradd: 'Crea un usuario, sin preguntar',
    '-d': 'Su carpeta personal',
    '-s': 'Su shell',
    '--group': 'Sus grupos secundarios',
    passwd: 'Cambia una contraseña',
    adduser: 'Crea un usuario paso a paso',
    'usermod -aG': 'Añade a un grupo',
    'usermod -G': 'Sustituye sus grupos',
    'usermod -g': 'Cambia el grupo principal',
    delgroup: 'Saca a un usuario de un grupo',
    groupdel: 'Borra un grupo',
    'userdel -r': 'Borra un usuario y su carpeta',
  },
  repaso: [
    ['Queréis crear el grupo clase', 'sudo groupadd clase'],
    ['Queréis crear a ana y que os pregunte los datos', 'sudo adduser ana'],
    ['Queréis añadir a ana al grupo clase sin quitarle los demás', 'sudo usermod -aG clase ana'],
    ['Queréis cambiarle la contraseña a ana', 'sudo passwd ana'],
    ['Queréis borrar a ana con todo lo suyo', 'sudo userdel -r ana'],
  ],
};
