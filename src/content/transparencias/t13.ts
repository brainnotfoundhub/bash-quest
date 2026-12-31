import { type Transparencias, consola, dos, nota, pregunta, rotulo, script, tarjetas } from './tipos';

export const t13: Transparencias = {
  mision: 13,
  objetivo: 'Hoy escribís vuestro primer programa para Linux.',
  notasPortada: 'Pregunta para empezar: ¿qué hacéis en el ordenador todos los días, siempre igual? Eso es lo que se mete en un script.',
  diapos: [
    {
      titulo: 'Un fichero con órdenes',
      cuerpo: [
        dos(
          script('saluda.sh', '#!/bin/bash', '# Mi primer script', 'echo Hola, mundo', 'whoami'),
          rotulo('Y al ejecutarlo', consola('$ bash saluda.sh', 'Hola, mundo', 'neo')),
        ),
      ],
      notas: 'Tres partes: la línea que dice **quién lo entiende**, los **comentarios** y las **órdenes**.\n\nCompáralo con un `.bat`: allí los comentarios son `REM` y no hace falta la primera línea.',
    },
    {
      titulo: 'nano',
      cuerpo: [
        tarjetas(['nano saluda.sh', 'Abrir o crear'], ['Ctrl+O', 'Guardar', 'Y después, Intro'], ['Ctrl+X', 'Salir'], ['Ctrl+K', 'Cortar la línea'], ['Ctrl+U', 'Pegar']),
        nota('Los atajos están escritos abajo. El `^` significa **Ctrl**.'),
      ],
      notas: 'Ábrelo en directo. El fallo de siempre: salir sin guardar. Si `nano` pregunta «¿Guardar?», es que hay cambios: **S** y después Intro.',
    },
    {
      titulo: 'Darle permiso',
      cuerpo: [
        consola('neo@nave:~/Anden$ ./puerta.sh', 'bash: ./puerta.sh: Permiso denegado', 'neo@nave:~/Anden$ chmod +x puerta.sh', 'neo@nave:~/Anden$ ./puerta.sh', 'La puerta está ABIERTA'),
        pregunta('¿Por qué hay que poner `./`?', 'Porque Linux no busca programas en el directorio en el que estás. `./` significa «está aquí».'),
      ],
      notas: 'Es una medida de seguridad: si alguien dejara en una carpeta un fichero llamado `ls`, no querríais ejecutarlo sin daros cuenta.',
    },
    {
      titulo: 'Cuatro maneras de ejecutarlo',
      cuerpo: [
        tarjetas(['./saluda.sh', 'La normal', 'Necesita la x'], ['bash saluda.sh', 'La de probar', 'No necesita la x'], ['sh saluda.sh', 'Con otra shell', 'Más limitada'], ['source ir.sh', 'En tu propia terminal', 'Los cambios se quedan']),
        consola('neo@nave:~/Anden$ bash ir.sh', '/tmp', 'neo@nave:~/Anden$ source ir.sh', '/tmp', 'neo@nave:/tmp$ pwd', '/tmp'),
      ],
      notas: 'El documento recomienda `sh`. En Ubuntu, `sh` **no es** bash: a partir de la misión 15 hay cosas que fallan. Por eso aquí usamos `./` o `bash`.\n\nHaz que miren el **prompt** después de cada orden.',
    },
  ],
  ordenes: {
    nano: 'Editor de texto',
    '#!/bin/bash': 'Primera línea de un script',
    '#': 'Comentario',
    bash: 'Ejecuta un script',
    'chmod +x': 'Permiso para ejecutarlo',
    './': 'Está en este directorio',
    sh: 'Otra shell, más sencilla',
    source: 'Lo ejecuta en tu terminal',
  },
  repaso: [
    ['¿Cuál es la primera línea de un script?', '#!/bin/bash'],
    ['Queréis escribir copia.sh', 'nano copia.sh'],
    ['Queréis darle permiso de ejecución', 'chmod +x copia.sh'],
    ['Queréis ejecutarlo', './copia.sh'],
    ['Queréis anular una línea sin borrarla', 'Una # delante'],
  ],
};
