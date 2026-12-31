import { type Transparencias, consola, dos, nota, piezas, pregunta, rotulo, tarjetas } from './tipos';

export const t04: Transparencias = {
  mision: 4,
  objetivo: 'Hoy aprendéis a leer, copiar, mover y borrar ficheros, uno a uno o de golpe.',
  notasPortada: 'Pregunta para empezar: tenéis mil fotos y queréis **solo las de marzo** en otra carpeta. ¿Cuánto tardáis con el ratón?',
  diapos: [
    {
      titulo: 'Leer ficheros',
      cuerpo: [
        consola('neo@nave:~/NaveVieja$ cat plano1.txt', 'Cubierta superior', 'neo@nave:~/NaveVieja$ cat Motor', 'cat: Motor: Es un directorio'),
        tarjetas(['cat', 'Todo de una vez'], ['more', 'Por páginas', 'Espacio avanza y q sale'], ['file', 'Qué tipo de fichero es', 'Mira el contenido, no la extensión']),
      ],
      notas: '`cat` es el `type` de Windows. El nombre viene de *concatenate*, no del gato.\n\nHaz la demostración de `more /etc/passwd` y sal con **q**.',
    },
    {
      titulo: 'Los detalles: ls -l',
      cuerpo: [
        piezas(['-', 'opcion', 'Tipo', '- fichero, d directorio'], ['rw-rw-r--', 'texto', 'Permisos', 'Misión 8'], ['neo neo', 'orden', 'Dueño y grupo'], ['18', 'texto', 'Bytes'], ['plano1.txt', 'ruta', 'Nombre']),
        consola('neo@nave:~/NaveVieja$ ls -l plano1.txt', '…plano1.txt'),
      ],
      notas: 'Hoy basta con saber leer **tres cosas**: el tipo, el tamaño y el nombre.\n\nPregunta: ¿cómo sabemos que algo es un directorio? Por la **d** del principio.',
    },
    {
      titulo: 'Copiar y mover',
      cuerpo: [
        dos(
          rotulo('cp: quedan dos', consola('$ cp carta.txt copia.txt', '$ ls c*', 'carta.txt  copia.txt')),
          rotulo('mv: queda uno', consola('$ mv copia.txt nota.txt', '$ ls c*', 'carta.txt')),
        ),
        nota('Siempre **origen** y después **destino**. Si el destino existe, lo **sustituyen sin preguntar**.'),
      ],
      notas: '`mv` hace dos trabajos: mover y **cambiar el nombre**. Si el destino es un directorio, mueve; si no existe, renombra.\n\nPara copiar un directorio hace falta `-r`. Para moverlo, no.',
    },
    {
      titulo: 'Comodines',
      cuerpo: [
        consola('neo@nave:~/NaveVieja$ ls plano*', 'plano10.txt  plano1.txt  plano2.txt', 'neo@nave:~/NaveVieja$ ls plano?.txt', 'plano1.txt  plano2.txt'),
        pregunta('¿Por qué no sale plano10.txt con el segundo?', 'Porque ? vale por un solo carácter, y 10 son dos.'),
      ],
      notas: 'Es **bash** quien los cambia por los nombres, antes de lanzar la orden. Por eso valen con todas.\n\nRegla de oro: **antes de `rm`, probad el comodín con `ls`**.',
    },
    {
      titulo: 'Lo que no se ve',
      cuerpo: [
        consola('neo@nave:~/NaveVieja/caja$ touch .secreto', 'neo@nave:~/NaveVieja/caja$ ls', 'neo@nave:~/NaveVieja/caja$ ls -a', '.  ..  .secreto'),
        nota('Un nombre que empieza por **punto** está oculto. No está protegido: solo no se ve.'),
      ],
      antes: ['mkdir caja', 'cd caja'],
      notas: 'Los programas guardan así su configuración en vuestra carpeta personal.\n\nLas opciones se juntan: `ls -al` son **todos y con detalles**.',
    },
  ],
  ordenes: {
    cat: 'Enseña un fichero',
    more: 'Lo enseña por páginas',
    touch: 'Crea un fichero vacío',
    cp: 'Copia un fichero',
    'cp -r': 'Copia un directorio entero',
    mv: 'Mueve o cambia el nombre',
    rm: 'Borra ficheros',
    file: 'Dice de qué tipo es',
    'ls -l': 'Lista con detalles',
    'ls -a': 'Lista también los ocultos',
    'ls -al': 'Las dos cosas',
    '*': 'Cualquier texto',
    '?': 'Un solo carácter',
  },
  repaso: [
    ['Queréis leer notas.txt', 'cat notas.txt'],
    ['Queréis una copia de notas.txt en Copias', 'cp notas.txt Copias'],
    ['Queréis que notas.txt se llame examen.txt', 'mv notas.txt examen.txt'],
    ['Queréis copiar la carpeta Fotos entera a Copias', 'cp -r Fotos Copias'],
    ['Queréis borrar todos los .tmp', 'rm *.tmp'],
    ['Queréis ver los ficheros ocultos', 'ls -a'],
  ],
};
