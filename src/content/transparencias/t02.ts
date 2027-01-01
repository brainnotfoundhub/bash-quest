import { type Transparencias, consola, dos, nota, piezas, pregunta, rotulo, tarjetas } from './tipos';

export const t02: Transparencias = {
  mision: 2,
  objetivo: 'Hoy aprendéis a saber dónde estáis y a moveros por Linux.',
  notasPortada: 'Pregunta para empezar: en Windows, ¿**dónde empieza** todo? En `C:`, en `D:`… Hoy vais a un sistema con **una sola entrada**.',
  diapos: [
    {
      titulo: 'Un solo árbol',
      cuerpo: [
        tarjetas(['/', 'La raíz', 'De aquí cuelga todo'], ['/home', 'Carpetas personales', 'La vuestra: /home/neo'], ['/etc', 'Configuración'], ['/bin', 'Programas'], ['/root', 'Casa del administrador']),
        pregunta('¿Y dónde está la unidad C:?', 'No hay. Los demás discos aparecen como un directorio más del árbol.'),
      ],
      notas: 'Dibuja el árbol en la pizarra **con la raíz arriba**.\n\nDiferencia dos cosas que se confunden: `/` es la raíz y `/root` es la carpeta del usuario root.',
    },
    {
      titulo: 'Dónde estoy y qué hay',
      cuerpo: [
        consola('neo@nave:~$ pwd', '/home/neo', 'neo@nave:~$ ls', 'Descargas  Documentos  Nave  nota.txt'),
        nota('`~` en el prompt es la **abreviatura** de `/home/neo`.'),
      ],
      notas: '`pwd` y `ls` son la pareja que más vais a usar. **Ante la duda, las dos**.\n\n`ls` es el `dir` de Windows. En pantalla, los directorios salen en azul.',
    },
    {
      titulo: 'Moverse con cd',
      cuerpo: [
        consola('neo@nave:~$ cd Nave', 'neo@nave:~/Nave$ cd Puente', 'neo@nave:~/Nave/Puente$ cd ..', 'neo@nave:~/Nave$ cd', 'neo@nave:~$ pwd', '/home/neo'),
        nota('`cd ..` lleva un **espacio**. Y `cd` a secas os lleva a casa.'),
      ],
      notas: 'Antes de cada clic, pregunta **qué dirá el prompt**.\n\nEn CMD, `cd` a secas dice dónde estás. Aquí **te mueve**: cuidado con la costumbre.',
    },
    {
      titulo: 'Absoluta o relativa',
      cuerpo: [
        dos(rotulo('Absoluta: desde la raíz', piezas(['/home', 'ruta', 'Empieza por /'], ['/neo/Nave', 'ruta', 'Vale desde cualquier sitio'])), rotulo('Relativa: desde donde estoy', piezas(['../', 'opcion', 'Subo uno'], ['Motor', 'ruta', 'Entro en Motor']))),
        pregunta('Estáis en /home/neo/Nave/Puente. ¿Cómo vais a Motor, que está al lado?', 'cd ../Motor, o cd /home/neo/Nave/Motor'),
      ],
      notas: 'El truco para distinguirlas: ¿**empieza por `/`**? Entonces es absoluta.\n\nCompáralo con dar una dirección postal completa o decir «la segunda a la derecha».',
    },
    {
      titulo: 'Tres errores de hoy',
      cuerpo: [
        consola('neo@nave:~$ cd nave', 'bash: cd: nave: No existe el archivo o el directorio', 'neo@nave:~$ cd..', 'cd..: no se encontró la orden', 'neo@nave:~$ cd Nave/Sala de carga', 'bash: cd: demasiados argumentos', 'neo@nave:~$ cd "Nave/Sala de carga"'),
      ],
      notas: 'Antes de cada respuesta, que digan **qué está mal**: una mayúscula, un espacio que falta y unas comillas.\n\nCon **Tab** se evitan los tres.',
    },
  ],
  ordenes: {
    pwd: 'Dónde estoy',
    ls: 'Qué hay aquí',
    cd: 'Ir a otro directorio (o a casa)',
    'cd ..': 'Subir un nivel',
    '/': 'La raíz del árbol',
    '~': 'Vuestra carpeta personal',
  },
  repaso: [
    ['No sabéis dónde estáis', 'pwd'],
    ['Queréis ver qué hay en /etc sin moveros', 'ls /etc'],
    ['Queréis subir un nivel', 'cd ..'],
    ['Queréis subir dos niveles', 'cd ../..'],
    ['Queréis volver a vuestra carpeta personal', 'cd'],
    ['Queréis entrar en «Mis fotos»', 'cd "Mis fotos"'],
  ],
};
