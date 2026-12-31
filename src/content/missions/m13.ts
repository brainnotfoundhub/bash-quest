import { conGente, texto } from './sistema';
import { type MissionDef, r } from './types';

const A = '/home/neo/Anden';
const HOLA = texto('#!/bin/bash', '# Mi primer script', 'echo Hola, mundo');

// Misión 13 · El primer script
export const m13: MissionDef = {
  id: 'm13',
  numero: 13,
  titulo: 'El primer script',
  introduccion: 'En el andén de Mobil hay alguien que no contesta a las órdenes. Escribe un programa: un fichero con órdenes que Linux ejecuta de arriba abajo.',
  comandosNuevos: ['nano', '#!/bin/bash', '#', 'bash', 'chmod +x', './', 'sh', 'source'],
  cwdInicial: A,
  baseFs: conGente(
    {
      Anden: {
        'cartel.txt': texto('Próximo tren: nunca.'),
        'ir.sh': texto('#!/bin/bash', '# Lleva a la carpeta de los trenes', 'cd /tmp', 'pwd'),
        'puerta.sh': texto('#!/bin/bash', 'echo La puerta está ABIERTA'),
        'roto.sh': texto('#!/bin/bash', '# Avisa por megafonía', 'eco Atención, por favor', 'Pwd', 'echo Fin del aviso'),
        'limpieza.sh': texto('#!/bin/bash', '# Limpieza del andén', 'echo Barriendo', 'rm cartel.txt', 'echo Andén limpio'),
      },
    },
    {},
  ),
  tutorial: [
    {
      id: 'm13-t0',
      titulo: 'Qué es un script',
      informativo: true,
      texto:
        'Un **script** es un fichero de texto con órdenes, una por línea. Al ejecutarlo, Linux las va haciendo de arriba abajo, igual que si las teclearas tú.\n\nEn Windows son los `.bat`. Aquí suelen acabar en `.sh`, aunque el nombre da igual: lo que cuenta es el **permiso de ejecución**.\n\nPara escribirlos se usa un editor. El nuestro se llama `nano`.',
    },
    {
      id: 'm13-t1',
      titulo: 'nano',
      texto:
        'Abre el editor con `nano saluda.sh` y escribe estas tres líneas:\n```\n#!/bin/bash\n# Mi primer script\necho Hola, mundo\n```\nGuarda con **Ctrl+O** e Intro, y sal con **Ctrl+X**.',
      explicacion:
        '- La primera línea dice **quién** entiende este fichero: el programa `/bin/bash`. Va siempre la primera y sin espacios delante.\n- Lo que empieza por `#` es un **comentario**: Linux lo ignora. Es para las personas.\n- Lo demás son órdenes.\n\nLos atajos están abajo, en la propia pantalla: `^X` quiere decir Ctrl+X.',
      comandoSugerido: 'nano saluda.sh',
      solucion: { comandos: ['nano saluda.sh'], ficheros: { [`${A}/saluda.sh`]: HOLA } },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Primera línea correcta', t: 'fs', asserts: [{ contenido: `${A}/saluda.sh`, regex: r`^#! ?/bin/bash\s*\n` }] },
          { nombre: 'Un comentario', t: 'fs', asserts: [{ contenido: `${A}/saluda.sh`, regex: r`\n\s*#` }] },
          { nombre: 'Un saludo', t: 'fs', asserts: [{ contenido: `${A}/saluda.sh`, regex: r`\n\s*echo\s+["']?Hola` }] },
        ],
      },
    },
    {
      id: 'm13-t2',
      titulo: 'bash fichero',
      texto: 'La forma más sencilla de ejecutarlo es dárselo a bash: `bash saluda.sh`.',
      explicacion: 'Tu primer programa ha hablado. El comentario no ha salido por ninguna parte: solo está para ti, o para quien lea esto dentro de un año. Que también serás tú, sin acordarte de nada.',
      comandoSugerido: 'bash saluda.sh',
      validador: { t: 'ran', patron: r`^bash\s+(\./)?saluda\.sh$`, salida: r`^Hola` },
    },
    {
      id: 'm13-t3',
      titulo: 'El permiso x',
      texto: 'Para usarlo como una orden más, se llama con `./` delante. Prueba `./saluda.sh`. No te dejará: le falta la **x**. Dásela con `chmod +x saluda.sh` y repite.',
      explicacion:
        '`chmod +x` es lo mismo que `a+x`: ejecución para todos.\n\nEl `./` significa «está **aquí**, en este directorio». Sin él, Linux solo busca en sus carpetas de programas y diría que no encuentra la orden.',
      comandoSugerido: 'chmod +x saluda.sh',
      solucion: { comandos: ['./saluda.sh', 'chmod +x saluda.sh', './saluda.sh'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Sin permiso', t: 'ran', patron: r`^\./saluda\.sh$`, salida: 'Permiso denegado' },
          { nombre: 'Permiso de ejecución', t: 'ran', patron: r`^chmod\s.*saluda\.sh$` },
          { nombre: 'Ejecutado con ./', t: 'ran', patron: r`^\./saluda\.sh$`, salida: r`^Hola` },
        ],
      },
    },
    {
      id: 'm13-t4',
      titulo: 'Varias órdenes',
      texto: 'Un script puede hacer muchas cosas seguidas. Ábrelo otra vez con `nano saluda.sh` y añade al final:\n```\nwhoami\npwd\n```\nGuarda, sal y ejecútalo con `./saluda.sh`.',
      explicacion: 'Una orden por línea, y se hacen en orden. El permiso de ejecución sigue puesto: solo hay que darlo una vez.\n\nTodo lo que ya sabes teclear lo puedes meter en un script.',
      comandoSugerido: 'nano saluda.sh',
      solucion: { comandos: ['nano saluda.sh', './saluda.sh'], ficheros: { [`${A}/saluda.sh`]: `${HOLA}whoami\npwd\n` } },
      validador: { t: 'ran', patron: r`^(\./|bash\s+)saluda\.sh$`, salida: r`^Hola[^\n]*\nneo\n/home/neo/Anden$` },
    },
    {
      id: 'm13-t5',
      titulo: 'sh',
      texto: 'También funciona con `sh`: escribe `sh saluda.sh`.',
      explicacion:
        '`sh` es una shell más antigua y más sencilla. Con un script corto da igual, pero **no entiende todo** lo que entiende bash, y en las próximas misiones se notará.\n\nRegla fácil: usa siempre `./` o `bash`.',
      comandoSugerido: 'sh saluda.sh',
      validador: { t: 'ran', patron: r`^sh\s+(\./)?saluda\.sh$`, salida: r`^Hola` },
    },
    {
      id: 'm13-t6',
      titulo: 'source',
      texto: '`ir.sh` contiene un `cd /tmp`. Ejecuta `bash ir.sh` y mira tu prompt: no te has movido. Ahora, `source ir.sh`.',
      explicacion:
        'Un script trabaja en **su propia** shell. Lo que cambia ahí dentro, como el directorio, se pierde al terminar.\n\nCon `source`, las órdenes se hacen en **la tuya**, como si las teclearas. Por eso esta vez sí te has movido. Listo para los retos.',
      comandoSugerido: 'source ir.sh',
      solucion: { comandos: ['bash ir.sh', 'source ir.sh'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Con bash', t: 'ran', patron: r`^(bash\s+|\./)ir\.sh$`, salida: r`^/tmp$`, en: A },
          { nombre: 'Con source', t: 'ran', patron: r`^(source|\.)\s+(\./)?ir\.sh$`, en: '/tmp' },
        ],
      },
    },
  ],
  retos: [
    {
      id: 'm13-r1',
      titulo: 'Primer informe',
      enunciado: 'Escribe `informe.sh`. Al ejecutarlo tiene que salir, por este orden:\n1. El texto `Informe del andén`.\n2. Tu nombre de usuario.\n3. El directorio en el que estás.\n\nLos dos últimos, con órdenes, no escritos a mano.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Primera línea: #!/bin/bash', t: 'fs', asserts: [{ contenido: `${A}/informe.sh`, regex: r`^#! ?/bin/bash\s*\n` }] },
          { nombre: 'El informe sale bien', t: 'script', ruta: `${A}/informe.sh`, casos: [{ salidaEsperada: ['Informe del andén', 'neo', A], modo: 'igual' }] },
          { nombre: 'Con órdenes', t: 'fs', asserts: [{ contenido: `${A}/informe.sh`, regex: r`\n\s*whoami` }, { contenido: `${A}/informe.sh`, contiene: 'pwd' }] },
        ],
      },
      pista1: 'Son cuatro líneas: la de siempre, un `echo` y las dos órdenes que ya usabas en las misiones 1 y 2.',
      pista2: 'Escribe `nano informe.sh` y, dentro:\n```\n#!/bin/bash\necho Informe del andén\nwhoami\npwd\n```',
      solucion: { comandos: ['nano informe.sh', 'bash informe.sh'], ficheros: { [`${A}/informe.sh`]: texto('#!/bin/bash', 'echo Informe del andén', 'whoami', 'pwd') } },
    },
    {
      id: 'm13-r2',
      titulo: 'La puerta tiene dueño',
      enunciado: 'Haz que `puerta.sh` lo pueda ejecutar **solo su dueño**, y ejecútalo con `./`.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'x solo para el dueño', t: 'fs', asserts: [{ permisos: `${A}/puerta.sh`, modo: '764' }] },
          { nombre: 'Puerta abierta', t: 'ran', patron: r`^\./puerta\.sh$`, salida: 'ABIERTA' },
        ],
      },
      pista1: '`chmod +x` se lo da a todos. Pon delante la letra del dueño.',
      pista2: 'Escribe `chmod u+x puerta.sh` y `./puerta.sh`.',
      solucion: { comandos: ['chmod u+x puerta.sh', './puerta.sh'] },
    },
    {
      id: 'm13-r3',
      titulo: 'Megafonía rota',
      enunciado: '`roto.sh` tiene **dos** órdenes mal escritas. Ejecútalo, lee los errores, que dicen en qué línea están, y arréglalo con `nano`.',
      validador: { t: 'script', ruta: `${A}/roto.sh`, casos: [{ salidaEsperada: ['Atención, por favor', A, 'Fin del aviso'], modo: 'igual' }] },
      pista1: 'Una de las órdenes no es la que parece: le falta una letra. En la otra sobra una mayúscula.',
      pista2: 'Escribe `nano roto.sh`. En la línea 3, cambia `eco` por `echo`. En la línea 4, `Pwd` por `pwd`.',
      solucion: { comandos: ['bash roto.sh', 'nano roto.sh', 'bash roto.sh'], ficheros: { [`${A}/roto.sh`]: texto('#!/bin/bash', '# Avisa por megafonía', 'echo Atención, por favor', 'pwd', 'echo Fin del aviso') } },
    },
    {
      id: 'm13-r4',
      titulo: 'No me borres el cartel',
      enunciado: '`limpieza.sh` borra el cartel del andén, y hace falta. No quites esa línea: **conviértela en un comentario**, para que se lea pero no se ejecute. Después, ejecútalo.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Línea convertida en comentario', t: 'fs', asserts: [{ contenido: `${A}/limpieza.sh`, regex: r`\n\s*#+\s*rm cartel\.txt` }] },
          { nombre: 'Limpieza hecha', t: 'ran', patron: r`^(bash\s+|\./)limpieza\.sh$`, salida: r`Barriendo\nAndén limpio` },
          { nombre: 'Cartel en su sitio', t: 'fs', asserts: [{ existe: `${A}/cartel.txt` }, { contenido: `${A}/limpieza.sh`, regex: r`#\s*rm` }] },
        ],
      },
      pista1: 'Basta con poner un símbolo al principio de la línea. No lo ejecutes hasta haberlo guardado.',
      pista2: 'Escribe `nano limpieza.sh`, pon una `#` delante de `rm cartel.txt`, guarda y escribe `bash limpieza.sh`.',
      solucion: { comandos: ['nano limpieza.sh', 'bash limpieza.sh'], ficheros: { [`${A}/limpieza.sh`]: texto('#!/bin/bash', '# Limpieza del andén', 'echo Barriendo', '# rm cartel.txt', 'echo Andén limpio') } },
    },
    {
      id: 'm13-r5',
      titulo: 'Montar el andén',
      enunciado: 'Escribe `montar.sh`: un script que cree el directorio `Vagones` y, dentro, `Uno` y `Dos`. Al terminar, tiene que decir `Listo`.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Primera línea: #!/bin/bash', t: 'fs', asserts: [{ contenido: `${A}/montar.sh`, regex: r`^#! ?/bin/bash\s*\n` }] },
          {
            nombre: 'Vagones montados',
            t: 'script',
            ruta: `${A}/montar.sh`,
            casos: [{ salidaEsperada: ['Listo'], modo: 'contiene', efectosFs: [{ esCarpeta: `${A}/Vagones/Uno` }, { esCarpeta: `${A}/Vagones/Dos` }] }],
          },
        ],
      },
      pista1: 'Las mismas órdenes que usarías a mano, una por línea. Recuerda que `mkdir -p` crea el camino entero.',
      pista2: 'Escribe `nano montar.sh` y, dentro:\n```\n#!/bin/bash\nmkdir -p Vagones/Uno Vagones/Dos\necho Listo\n```',
      solucion: { comandos: ['nano montar.sh'], ficheros: { [`${A}/montar.sh`]: texto('#!/bin/bash', 'mkdir -p Vagones/Uno Vagones/Dos', 'echo Listo') } },
    },
    {
      id: 'm13-r6',
      titulo: 'Jefe: hablar con Sati',
      jefe: true,
      enunciado:
        'Solo entiende a otros programas. Escribe `hola.sh`:\n1. Empieza por la línea que toca y lleva al menos **un comentario**.\n2. Dice `Hola, Sati`.\n3. Crea el directorio `Billetes` y, dentro, `neo.txt` con el texto `Ida y vuelta`.\n4. Enseña en pantalla ese fichero.\n5. Lo puede ejecutar cualquiera. Ejecútalo con `./`.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Empieza bien y con comentario', t: 'fs', asserts: [{ contenido: `${A}/hola.sh`, regex: r`^#! ?/bin/bash\s*\n[\s\S]*#\s*\S` }] },
          {
            nombre: 'Saludo y billete',
            t: 'script',
            ruta: `${A}/hola.sh`,
            casos: [{ salidaEsperada: ['Hola, Sati', 'Ida y vuelta'], modo: 'contiene', efectosFs: [{ contenido: `${A}/Billetes/neo.txt`, regex: r`^Ida y vuelta\n$` }] }],
          },
          { nombre: 'Ejecutable para todos', t: 'fs', asserts: [{ permisos: `${A}/hola.sh`, modo: '775' }] },
          { nombre: 'Ejecutado con ./', t: 'ran', patron: r`^\./hola\.sh$`, salida: 'Ida y vuelta' },
        ],
      },
      pista1: 'Para meter texto en un fichero desde el script, `echo` y una flecha. Si lo ejecutas dos veces, `mkdir` se quejará de que ya existe: con `-p` no lo hace.',
      pista2: 'Dentro de `hola.sh`:\n```\n#!/bin/bash\n# Saluda a Sati\necho Hola, Sati\nmkdir -p Billetes\necho Ida y vuelta > Billetes/neo.txt\ncat Billetes/neo.txt\n```\nDespués, `chmod +x hola.sh` y `./hola.sh`.',
      solucion: {
        comandos: ['nano hola.sh', 'chmod +x hola.sh', './hola.sh'],
        ficheros: { [`${A}/hola.sh`]: texto('#!/bin/bash', '# Saluda a Sati', 'echo Hola, Sati', 'mkdir -p Billetes', 'echo Ida y vuelta > Billetes/neo.txt', 'cat Billetes/neo.txt') },
      },
    },
  ],
};
