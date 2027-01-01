import { conGente, texto } from './sistema';
import { type MissionDef, r } from './types';

const C = '/home/neo/Consola';
const SALUDOS = texto('#!/bin/bash', 'function saluda {', '  echo "Hola, $1"', '}', 'saluda Sati', 'saluda Neo');
const AREA = texto('#!/bin/bash', 'function area {', '  echo "El área es $(($1 * $2))"', '}', 'read -p "Ancho: " a', 'read -p "Largo: " l', 'area $a $l');
const PANEL = texto(
  '#!/bin/bash',
  'function donde {',
  '  echo "Estás en $PWD"',
  '}',
  'function quien {',
  '  echo "Eres"',
  '  whoami',
  '}',
  'opcion=""',
  'while [ "$opcion" != "0" ]',
  'do',
  '  echo "1 Dónde   2 Quién   0 Salir"',
  '  read opcion',
  '  case $opcion in',
  '  1) donde ;;',
  '  2) quien ;;',
  '  0) echo "Adiós" ;;',
  '  *) echo "No existe" ;;',
  '  esac',
  'done',
);
const CONSOLA = texto(
  '#!/bin/bash',
  '# Consola del Nodo Cero',
  'function disco {',
  '  df -h',
  '}',
  'function crear {',
  '  read -p "Nombre: " n',
  '  if [ -d "$n" ]',
  '  then',
  '    echo "Ya existe"',
  '  else',
  '    mkdir "$n"',
  '    echo "Creado $n"',
  '  fi',
  '}',
  'function contar {',
  '  t=0',
  '  for f in *',
  '  do',
  '    t=$((t + 1))',
  '  done',
  '  echo "Hay $t cosas"',
  '}',
  'function sati {',
  '  echo "Hola, soy Sati"',
  '}',
  'opcion=""',
  'while [ "$opcion" != "0" ]',
  'do',
  '  echo "1 Disco  2 Crear  3 Contar  4 Sati  0 Salir"',
  '  read opcion',
  '  case $opcion in',
  '  1) disco ;;',
  '  2) crear ;;',
  '  3) contar ;;',
  '  4) sati ;;',
  '  0) echo "Hasta pronto" ;;',
  '  *) echo "Opción incorrecta" ;;',
  '  esac',
  'done',
);

// Misión 18 · El menú del administrador
export const m18: MissionDef = {
  id: 'm18',
  numero: 18,
  titulo: 'El menú del administrador',
  introduccion: 'La última noche en el Nodo Cero. Escribe la consola con la que se gobernará este sitio: un menú, y una función para cada cosa.',
  comandosNuevos: ['function', 'llamar a una función', '$1 en una función', 'menú'],
  cwdInicial: C,
  baseFs: conGente(
    {
      Consola: {
        'alreves.sh': texto('#!/bin/bash', 'avisa', 'function avisa {', '  echo "Aviso: queda un minuto"', '}'),
        'circulo.sh': texto('#!/bin/bash', 'function doble {', '  echo "El doble es $(($1 * 2))"', '}', 'doble(5)'),
        'notas.txt': texto('Pendiente: cambiar el cartel de Mobil.'),
      },
    },
    {},
  ),
  tutorial: [
    {
      id: 'm18-t1',
      titulo: 'Una función',
      texto: 'Una **función** es un trozo de script con nombre. Se escribe una vez y se usa todas las que quieras. Crea `saludos.sh` y ejecútalo:\n```\n#!/bin/bash\nfunction saluda {\n  echo "Hola, $1"\n}\nsaluda Sati\nsaluda Neo\n```',
      explicacion:
        'Hasta que no la **llamas** por su nombre, no hace nada: solo le has explicado cómo se hace.\n\nDentro de la función, `$1` es lo primero que le das **a ella**, no al script. Primero ha sido `Sati`, y luego, `Neo`.\n\nVerás también otra forma de escribirla: `saluda() {`. Es lo mismo.',
      comandoSugerido: 'nano saludos.sh',
      solucion: { comandos: ['nano saludos.sh', 'bash saludos.sh'], ficheros: { [`${C}/saludos.sh`]: SALUDOS } },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Función definida', t: 'fs', asserts: [{ contenido: `${C}/saludos.sh`, regex: r`(function\s+saluda|saluda\s*\(\))[\s\S]*\}` }] },
          { nombre: 'Llamada dos veces', t: 'ran', patron: r`^(bash\s+|\./)saludos\.sh$`, salida: r`^Hola, Sati\nHola, Neo$` },
        ],
      },
    },
    {
      id: 'm18-t2',
      titulo: 'Primero se explica',
      texto: 'Ejecuta `bash alreves.sh`: no encuentra `avisa`. Ábrelo con `nano`, pasa la línea `avisa` **al final** y vuelve a probar.',
      explicacion: 'Bash lee de arriba abajo. Cuando llegó a `avisa`, todavía nadie le había contado qué era.\n\nLa costumbre: **todas las funciones arriba** y el programa debajo.',
      comandoSugerido: 'bash alreves.sh',
      solucion: { comandos: ['bash alreves.sh', 'nano alreves.sh', 'bash alreves.sh'], ficheros: { [`${C}/alreves.sh`]: texto('#!/bin/bash', 'function avisa {', '  echo "Aviso: queda un minuto"', '}', 'avisa') } },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'No la encuentra', t: 'ran', patron: r`^(bash\s+|\./)alreves\.sh$`, salida: 'no encontrada' },
          { nombre: 'Aviso en pantalla', t: 'ran', patron: r`^(bash\s+|\./)alreves\.sh$`, salida: r`^Aviso: queda un minuto$` },
        ],
      },
    },
    {
      id: 'm18-t3',
      titulo: 'Darle datos',
      texto: 'Los datos se le dan **detrás**, con espacios, como a cualquier orden. Crea `area.sh` y pruébalo:\n```\n#!/bin/bash\nfunction area {\n  echo "El área es $(($1 * $2))"\n}\nread -p "Ancho: " a\nread -p "Largo: " l\narea $a $l\n```',
      explicacion: 'Se llama con `area 6 7`, sin paréntesis. En otros lenguajes sería `area(6, 7)`, y aquí eso da un error.\n\nUna función tuya se usa igual que `ls` o `cp`. Estás **inventando órdenes**.',
      comandoSugerido: 'nano area.sh',
      solucion: { comandos: ['nano area.sh', 'bash area.sh'], ficheros: { [`${C}/area.sh`]: AREA }, respuestas: ['6', '7'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Con una función', t: 'fs', asserts: [{ contenido: `${C}/area.sh`, regex: r`(function\s+area|area\s*\(\))` }] },
          { nombre: 'Calcula bien', t: 'script', ruta: `${C}/area.sh`, casos: [{ stdin: ['6', '7'], salidaEsperada: ['El área es 42'], modo: 'contiene' }] },
          { nombre: 'Ejecutada', t: 'ran', patron: r`^(bash\s+|\./)area\.sh$`, salida: 'área es' },
        ],
      },
    },
    {
      id: 'm18-t4',
      titulo: 'Un menú que vuelve',
      texto:
        'Ahora, todo junto: funciones, `while` y `case`. Crea `panel.sh`, pruébalo y sal con 0:\n```\n#!/bin/bash\nfunction donde {\n  echo "Estás en $PWD"\n}\nfunction quien {\n  echo "Eres"\n  whoami\n}\nopcion=""\nwhile [ "$opcion" != "0" ]\ndo\n  echo "1 Dónde   2 Quién   0 Salir"\n  read opcion\n  case $opcion in\n  1) donde ;;\n  2) quien ;;\n  0) echo "Adiós" ;;\n  *) echo "No existe" ;;\n  esac\ndone\n```',
      explicacion:
        'Mira cómo se reparte el trabajo:\n- Las **funciones** hacen las cosas.\n- El `case` decide **cuál**.\n- El `while` vuelve a enseñar el menú hasta que eliges 0.\n\nPara añadir una opción nueva basta una función y una línea. Listo para los últimos retos.',
      comandoSugerido: 'nano panel.sh',
      solucion: { comandos: ['nano panel.sh', 'bash panel.sh'], ficheros: { [`${C}/panel.sh`]: PANEL }, respuestas: ['1', '2', '0'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'El menú vuelve a salir', t: 'script', ruta: `${C}/panel.sh`, casos: [{ stdin: ['1', '2', '9', '0'], salidaEsperada: ['Estás en /home/neo/Consola', 'Eres', 'neo', 'No existe', 'Adiós'], modo: 'contiene' }] },
          { nombre: 'Ejecutado hasta salir', t: 'ran', patron: r`^(bash\s+|\./)panel\.sh$`, salida: 'Adiós' },
        ],
      },
    },
  ],
  retos: [
    {
      id: 'm18-r1',
      titulo: 'Con marco',
      enunciado: 'Escribe `cartel.sh` con una función `cartel` que enseñe lo que le des entre asteriscos. Llámala **dos veces**, para que salga:\n```\n*** Zion ***\n*** Mobil ***\n```',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Función cartel', t: 'fs', asserts: [{ contenido: `${C}/cartel.sh`, regex: r`(function\s+cartel|cartel\s*\(\))[^}]*\$` }] },
          { nombre: 'Los dos carteles', t: 'script', ruta: `${C}/cartel.sh`, casos: [{ salidaEsperada: ['*** Zion ***', '*** Mobil ***'], modo: 'igual' }] },
          { nombre: 'Llamada dos veces', t: 'fs', asserts: [{ contenido: `${C}/cartel.sh`, regex: r`\n\s*cartel\s+["']?Zion["']?\s*[\n;]\s*cartel\s+["']?Mobil` }] },
        ],
      },
      pista1: 'Un solo `echo` dentro de la función, con `$1` en medio. Pon comillas, o los asteriscos saldrán a saludar a los ficheros.',
      pista2: 'Dentro de `cartel.sh`:\n```\n#!/bin/bash\nfunction cartel {\n  echo "*** $1 ***"\n}\ncartel Zion\ncartel Mobil\n```',
      solucion: { comandos: ['nano cartel.sh', 'bash cartel.sh'], ficheros: { [`${C}/cartel.sh`]: texto('#!/bin/bash', 'function cartel {', '  echo "*** $1 ***"', '}', 'cartel Zion', 'cartel Mobil') } },
    },
    {
      id: 'm18-r2',
      titulo: 'Mal llamada',
      enunciado: '`circulo.sh` lo escribió alguien acostumbrado a otro lenguaje. Arréglalo cambiando **una sola línea** para que diga `El doble es 10`.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Dice el doble', t: 'script', ruta: `${C}/circulo.sh`, casos: [{ salidaEsperada: ['El doble es 10'], modo: 'igual' }] },
          { nombre: 'Con la función', t: 'fs', asserts: [{ contenido: `${C}/circulo.sh`, regex: r`function doble[\s\S]*\n\s*doble\s+["']?5` }] },
        ],
      },
      pista1: 'En bash, los datos van detrás del nombre, con un espacio. Los paréntesis sobran.',
      pista2: 'La última línea tiene que ser `doble 5`.',
      solucion: { comandos: ['bash circulo.sh', 'nano circulo.sh'], ficheros: { [`${C}/circulo.sh`]: texto('#!/bin/bash', 'function doble {', '  echo "El doble es $(($1 * 2))"', '}', 'doble 5') } },
    },
    {
      id: 'm18-r3',
      titulo: 'Calculadora',
      enunciado: 'Escribe `calcula.sh` con dos funciones, `suma` y `resta`. El script recibe tres parámetros: la operación y dos números.\n```\nbash calcula.sh suma 9 5\n14\nbash calcula.sh resta 9 5\n4\n```\nCon otra operación, dice `No sé hacer eso`.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Las dos funciones', t: 'fs', asserts: [{ contenido: `${C}/calcula.sh`, regex: r`(function\s+suma|suma\s*\(\))` }, { contenido: `${C}/calcula.sh`, regex: r`(function\s+resta|resta\s*\(\))` }] },
          {
            nombre: 'Calcula y avisa',
            t: 'script',
            ruta: `${C}/calcula.sh`,
            casos: [
              { args: ['suma', '9', '5'], salidaEsperada: ['14'], modo: 'igual' },
              { args: ['resta', '9', '5'], salidaEsperada: ['4'], modo: 'igual' },
              { args: ['adivina', '1', '2'], salidaEsperada: ['No sé hacer eso'], modo: 'igual' },
            ],
          },
        ],
      },
      pista1: 'Un `case` con `$1` decide a cuál llamar. A la función hay que **pasarle** los números: `suma $2 $3`. Dentro, serán su `$1` y su `$2`.',
      pista2: 'Dentro de `calcula.sh`:\n```\n#!/bin/bash\nfunction suma {\n  echo $(($1 + $2))\n}\nfunction resta {\n  echo $(($1 - $2))\n}\ncase $1 in\nsuma) suma $2 $3 ;;\nresta) resta $2 $3 ;;\n*) echo "No sé hacer eso" ;;\nesac\n```',
      solucion: {
        comandos: ['nano calcula.sh'],
        ficheros: { [`${C}/calcula.sh`]: texto('#!/bin/bash', 'function suma {', '  echo $(($1 + $2))', '}', 'function resta {', '  echo $(($1 - $2))', '}', 'case $1 in', 'suma) suma $2 $3 ;;', 'resta) resta $2 $3 ;;', '*) echo "No sé hacer eso" ;;', 'esac') },
      },
    },
    {
      id: 'm18-r4',
      titulo: 'Función para muchos',
      enunciado: 'Escribe `salas.sh` con una función `sala` que cree el directorio que le digas y diga `Creada` y su nombre; pero si **ya existe**, que diga `Ya estaba` y su nombre. El script la usa con **cada parámetro** que reciba. Con `bash salas.sh Norte Sur Norte`:\n```\nCreada Norte\nCreada Sur\nYa estaba Norte\n```',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Función sala', t: 'fs', asserts: [{ contenido: `${C}/salas.sh`, regex: r`(function\s+sala|sala\s*\(\))` }] },
          { nombre: 'Crea o avisa', t: 'script', ruta: `${C}/salas.sh`, casos: [{ args: ['Norte', 'Sur', 'Norte'], salidaEsperada: ['Creada Norte', 'Creada Sur', 'Ya estaba Norte'], modo: 'igual', efectosFs: [{ esCarpeta: `${C}/Norte` }, { esCarpeta: `${C}/Sur` }] }] },
        ],
      },
      pista1: 'Dentro de la función, un `if` con `-d`. Fuera, un `for` que recorra `$@` y la llame en cada vuelta.',
      pista2: 'Dentro de `salas.sh`:\n```\n#!/bin/bash\nfunction sala {\n  if [ -d "$1" ]\n  then\n    echo "Ya estaba $1"\n  else\n    mkdir "$1"\n    echo "Creada $1"\n  fi\n}\nfor s in $@\ndo\n  sala $s\ndone\n```',
      solucion: { comandos: ['nano salas.sh'], ficheros: { [`${C}/salas.sh`]: texto('#!/bin/bash', 'function sala {', '  if [ -d "$1" ]', '  then', '    echo "Ya estaba $1"', '  else', '    mkdir "$1"', '    echo "Creada $1"', '  fi', '}', 'for s in $@', 'do', '  sala $s', 'done') } },
    },
    {
      id: 'm18-r5',
      titulo: 'Jefe: la consola',
      jefe: true,
      enunciado:
        'La consola que gobernará el Nodo Cero. Escribe `consola.sh`, con **una función para cada opción** y un menú que vuelve a salir hasta que se elige 0:\n- **1**: enseña cómo está el disco, para personas.\n- **2**: pregunta un nombre y crea ese directorio. Dice `Creado` y el nombre; si ya existía, `Ya existe`.\n- **3**: cuenta lo que hay en el directorio y dice `Hay 4 cosas`, con el número que sea.\n- **4**: dice `Hola, soy Sati`. Esta es suya.\n- **0**: dice `Hasta pronto` y termina.\n- Otra cosa: `Opción incorrecta`.\n\nEs largo. Hazlo por partes y prueba cada una.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Al menos cuatro funciones', t: 'fs', asserts: [{ contenido: `${C}/consola.sh`, regex: r`(?:(?:function\s+\w+|\n\s*\w+\s*\(\))[\s\S]*?){4}` }] },
          { nombre: 'Disco (1)', t: 'script', ruta: `${C}/consola.sh`, casos: [{ stdin: ['1', '0'], salidaEsperada: ['Uso%', '/dev/sda2', 'Hasta pronto'], modo: 'contiene' }] },
          { nombre: 'Crear (2)', t: 'script', ruta: `${C}/consola.sh`, casos: [{ stdin: ['2', 'Andén', '2', 'Andén', '0'], salidaEsperada: ['Creado Andén', 'Ya existe'], modo: 'contiene', efectosFs: [{ esCarpeta: `${C}/Andén` }] }] },
          { nombre: 'Contar (3)', t: 'script', ruta: `${C}/consola.sh`, casos: [{ args: ['; cd Tres ; bash ../consola.sh'], stdin: ['0', '3', '0'], salidaEsperada: ['Hasta pronto', 'Hay 3 cosas', 'Hasta pronto'], modo: 'contiene', fsAdicional: { home: { neo: { Consola: { Tres: { a: '', b: '', c: {} } } } } } }] },
          { nombre: 'Sati (4)', t: 'script', ruta: `${C}/consola.sh`, casos: [{ stdin: ['4', '0'], salidaEsperada: ['Hola, soy Sati', 'Hasta pronto'], modo: 'contiene' }] },
          { nombre: 'Salir y opción incorrecta', t: 'script', ruta: `${C}/consola.sh`, casos: [{ stdin: ['7', '0', '4'], salidaEsperada: ['Opción incorrecta', 'Hasta pronto'], modo: 'contiene', noContiene: ['soy Sati'] }] },
        ],
      },
      pista1: 'Copia la forma de `panel.sh` y cambia las funciones. Para contar, un `for f in *` que sume uno en cada vuelta. En la 2, un `if` con `-d`.',
      pista2: `Dentro de \`consola.sh\`:\n\`\`\`\n${CONSOLA}\`\`\``,
      solucion: { comandos: ['nano consola.sh', 'bash consola.sh'], ficheros: { [`${C}/consola.sh`]: CONSOLA }, respuestas: ['1', '2', 'Zion', '3', '4', '0'] },
    },
  ],
};
