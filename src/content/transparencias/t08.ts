import { type Transparencias, consola, dos, nota, piezas, pregunta, rotulo, tarjetas } from './tipos';

export const t08: Transparencias = {
  mision: 8,
  objetivo: 'Hoy aprendéis a decidir quién puede leer, cambiar o ejecutar cada fichero.',
  notasPortada: 'Pregunta para empezar: en un ordenador compartido, ¿quién debería poder leer vuestro trabajo? ¿Y cambiarlo?',
  diapos: [
    {
      titulo: 'Diez caracteres',
      cuerpo: [
        piezas(['-', 'texto', 'Tipo', '- fichero, d directorio'], ['rw-', 'orden', 'Dueño (u)'], ['rw-', 'opcion', 'Grupo (g)'], ['r--', 'ruta', 'Los demás (o)']),
        consola('neo@nave:~/Pasillos$ ls -l norma.txt', '-rw-rw-r-- 1 neo neo …norma.txt'),
      ],
      notas: 'Lee uno en voz alta con ellos: «el dueño lee y escribe, el grupo lee y escribe, los demás solo leen».\n\nDespués, dicta uno y que lo escriban.',
    },
    {
      titulo: 'Qué significa cada letra',
      cuerpo: [
        dos(
          rotulo('En un fichero', tarjetas(['r', 'Leerlo'], ['w', 'Cambiarlo'], ['x', 'Ejecutarlo'])),
          rotulo('En un directorio', tarjetas(['r', 'Ver los nombres'], ['w', 'Crear y borrar dentro'], ['x', 'Entrar'])),
        ),
      ],
      notas: 'Lo que más sorprende: para **borrar** un fichero cuenta la `w` del **directorio**, no la del fichero.',
    },
    {
      titulo: 'chmod: quién, dar o quitar, qué',
      cuerpo: [
        piezas(['chmod', 'orden', 'Cambiar permisos'], ['go', 'opcion', 'A quién', 'u g o a'], ['-', 'texto', 'Quitar', 'o + para dar'], ['rw', 'opcion', 'Qué', 'r w x'], ['secreto.txt', 'ruta', 'Dónde']),
        consola('neo@nave:~/Pasillos$ chmod go-rw secreto.txt', 'neo@nave:~/Pasillos$ ls -l secreto.txt', '-rw------- 1 neo neo …secreto.txt'),
      ],
      notas: 'Va **todo junto**. En el documento aparece `ugo + rwx` con espacios: así da error.\n\n`a` es lo mismo que `ugo`.',
    },
    {
      titulo: 'Escribir no es leer',
      cuerpo: [
        consola('neo@nave:~/Pasillos$ ls -l sellado.txt', '--w------- 1 neo neo …sellado.txt', 'neo@nave:~/Pasillos$ cat sellado.txt', 'cat: sellado.txt: Permiso denegado'),
        pregunta('Es vuestro. ¿Cómo lo arregláis?', '`chmod u+r sellado.txt`'),
      ],
      notas: 'El documento dice que la `w` permite también leer. No es así: cada permiso va por su cuenta, y aquí se ve.',
    },
    {
      titulo: 'Lo que no es tuyo',
      cuerpo: [
        consola('neo@nave:~/Pasillos$ chmod o+r impreso.txt', "chmod: cambiando los permisos de 'impreso.txt': Operación no permitida", 'neo@nave:~/Pasillos$ sudo chmod o+r impreso.txt', 'neo@nave:~/Pasillos$ cat impreso.txt', 'Solicitud de permiso para pedir permiso.'),
        nota('Los permisos los cambia **el dueño**. Y root, siempre.'),
      ],
      notas: 'Dos errores distintos: **Permiso denegado** (no puedes leerlo) y **Operación no permitida** (no eres quién para cambiarlo).',
    },
  ],
  ordenes: {
    'ls -l': 'Enseña los permisos',
    chmod: 'Los cambia',
    'u g o a': 'Dueño, grupo, demás, todos',
    'r w x': 'Leer, escribir, ejecutar',
    '+ y -': 'Dar y quitar',
  },
  repaso: [
    ['Queréis que nadie más lea diario.txt', 'chmod go-r diario.txt'],
    ['Queréis que todos puedan ejecutar juego.sh', 'chmod a+x juego.sh'],
    ['Queréis protegerlo de vosotros mismos', 'chmod u-w trabajo.txt'],
    ['Queréis que el grupo pueda entrar en Fotos', 'chmod g+x Fotos'],
    ['¿Quién puede cambiar un -rw-r--r--?', 'Solo el dueño'],
  ],
};
