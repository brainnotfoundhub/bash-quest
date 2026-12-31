import { type Transparencias, consola, dos, nota, piezas, pregunta, rotulo, tarjetas } from './tipos';

export const t11: Transparencias = {
  mision: 11,
  objetivo: 'Hoy aprendéis a cuidar un equipo: disco, programas, copias de seguridad y apagado.',
  notasPortada: 'Pregunta para empezar: ¿quién ha perdido alguna vez un trabajo por no tener copia? Que levante la mano también quien no quiera admitirlo.',
  diapos: [
    {
      titulo: '¿Cabe algo más?',
      cuerpo: [
        dos(
          rotulo('df: el disco entero', consola('$ df -h /', 'S.ficheros     Tamaño Usados  Disp Uso% Montado en', '/dev/sda2         24G    22G  827M  97% /')),
          rotulo('du: cada directorio', consola('$ du -sh Musica', '55M	Musica')),
        ),
        nota('`-h`, de *human*: para personas.'),
      ],
      notas: 'Orden de trabajo: `df` para saber **si** hay problema y `du` para saber **dónde**.',
    },
    {
      titulo: '¿Qué equipo es este?',
      cuerpo: [
        consola('neo@nave:~/Bodega$ uname', 'Linux', 'neo@nave:~/Bodega$ uname -a', 'Linux nave …x86_64 GNU/Linux', 'neo@nave:~/Bodega$ logname', 'neo'),
      ],
      notas: '`x86_64` quiere decir 64 bits. Es lo que preguntan las páginas de descarga.',
    },
    {
      titulo: 'Instalar programas',
      cuerpo: [
        piezas(['sudo', 'opcion', 'Como root'], ['apt-get', 'orden', 'El almacén'], ['install', 'opcion', 'Qué hace', 'update, install, remove'], ['cowsay', 'texto', 'Paquete']),
        tarjetas(['sudo apt-get update', 'Trae el catálogo', 'No instala nada'], ['sudo apt-get install whois', 'Instala un programa']),
      ],
      notas: 'Es como la tienda del móvil, que copió la idea bastantes años después.\n\n¿Por qué es más seguro que descargar de una página? Porque todo pasa por el mismo almacén, y está firmado.',
    },
    {
      titulo: 'Copias con tar',
      cuerpo: [
        piezas(['tar', 'orden', 'Copia'], ['-cvf', 'opcion', 'Letras', 'c crear, t ver, x extraer'], ['copia.tar', 'ruta', 'La copia', 'justo detrás de la f'], ['Planos', 'texto', 'Qué guarda']),
        consola('neo@nave:~/Bodega$ tar -cvf copia.tar Planos', 'Planos/', '…', 'neo@nave:~/Bodega$ tar -tf copia.tar', 'Planos/', '…'),
      ],
      notas: 'Con la **z** se comprime: `.tar.gz`. Es el zip de Linux.\n\nPregunta: ¿dónde guardaríais la copia? En el mismo disco no sirve de mucho.',
    },
    {
      titulo: 'Apagar bien',
      cuerpo: [
        tarjetas(['sudo shutdown', 'Dentro de un minuto'], ['sudo shutdown +10', 'Dentro de diez'], ['sudo shutdown -h now', 'Ya'], ['sudo shutdown -c', 'Cancelar'], ['sudo reboot', 'Reiniciar ya']),
        pregunta('En un servidor, ¿qué mirarías antes de apagar?', 'Quién está conectado, con `who`.'),
      ],
      notas: 'El guion de `-h` tiene que ser el corto, el del teclado. En el documento aparece uno largo y, si se copia y se pega, falla.',
    },
  ],
  ordenes: {
    df: 'Espacio en los discos',
    'df -h': 'En megas y gigas',
    du: 'Lo que ocupa cada directorio',
    'du -sh': 'Solo el total',
    uname: 'Qué sistema es',
    logname: 'Quién inició la sesión',
    'apt-get update': 'Pone al día el catálogo',
    'apt-get install': 'Instala un programa',
    tar: 'Copias de seguridad',
    shutdown: 'Apaga',
    reboot: 'Reinicia',
  },
  repaso: [
    ['Queréis saber cuánto disco queda', 'df -h'],
    ['Queréis saber cuánto ocupa Fotos', 'du -sh Fotos'],
    ['Queréis instalar el juego nsnake', 'sudo apt-get install nsnake'],
    ['Queréis guardar Fotos en fotos.tar', 'tar -cvf fotos.tar Fotos'],
    ['Queréis apagar ahora mismo', 'sudo shutdown -h now'],
  ],
};
