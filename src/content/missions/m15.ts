import { conGente, texto } from './sistema';
import { type MissionDef, r } from './types';

const N = '/home/neo/Enfermeria';
const SUMA = texto('#!/bin/bash', 'read -p "Primer número: " a', 'read -p "Segundo número: " b', 'suma=`expr $a + $b`', 'echo "La suma es $suma"');
const TERMOMETRO = texto('#!/bin/bash', 'grados=36', 'fiebre=$((grados + 2))', 'echo "Sati está a $fiebres grados"');
const SATI = (intrusa: boolean) =>
  texto('#!/bin/bash', 'x=7', 'y=2', 'a=`expr $x + $y`', 'b=$((a * 10))', ...(intrusa ? ['# Acceso de mantenimiento. No modificar. Atentamente, S.', 'b=$((b + 909))'] : []), 'c=$((b - a))', 'echo "Total: $c"', 'echo "Vuelvo en un rato"');

// Misión 15 · Cuentas claras
export const m15: MissionDef = {
  id: 'm15',
  numero: 15,
  titulo: 'Cuentas claras',
  introduccion: 'A Sati no le salen las cuentas. Aprende a calcular dentro de un script y a recorrerlo paso a paso para encontrar dónde se tuerce.',
  comandosNuevos: ['expr', '\\*', '`orden`', '$(( ))', '$[ ]', '%', 'bash -x', 'bash -v'],
  cwdInicial: N,
  baseFs: conGente(
    {
      Enfermeria: {
        'termometro.sh': TERMOMETRO,
        'sati.sh': SATI(true),
        'receta.txt': texto('Agua, reposo y nada de recursividad.'),
        'doble.sh': texto('#!/bin/bash', '# Calcula el doble de un número', 'doble=`expr $1 * 2`', 'echo "El doble de $1 es $doble"'),
      },
    },
    {},
  ),
  tutorial: [
    {
      id: 'm15-t1',
      titulo: 'expr',
      texto: 'Escribe `echo 7+2`. Bash no calcula: repite. Para hacer cuentas está `expr`: escribe `expr 7 + 2`.',
      explicacion: 'Con `expr`, **cada cosa separada por espacios**: los números y el signo. Si escribes `expr 7+2`, todo junto, te devuelve `7+2` tal cual.\n\nLa resta es `-`; la división, `/`.',
      comandoSugerido: 'expr 7 + 2',
      validador: { t: 'ran', patron: r`^expr\s+7\s+\+\s+2$`, salida: r`^9$` },
    },
    {
      id: 'm15-t2',
      titulo: 'Enteros y resto',
      texto: 'Bash solo usa números **enteros**. Mira cuánto es `expr 7 / 2` y, después, lo que sobra: `expr 7 % 2`.',
      explicacion:
        'Siete entre dos son 3 y sobra 1. No hay 3,5 que valga.\n\nEl **resto**, `%`, es más útil de lo que parece: si el resto de dividir entre 2 es 0, el número es par.',
      comandoSugerido: 'expr 7 / 2',
      solucion: { comandos: ['expr 7 / 2', 'expr 7 % 2'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'División', t: 'ran', patron: r`^expr\s+7\s+/\s+2$`, salida: r`^3$` },
          { nombre: 'Resto', t: 'ran', patron: r`^expr\s+7\s+%\s+2$`, salida: r`^1$` },
        ],
      },
    },
    {
      id: 'm15-t3',
      titulo: 'El asterisco sociable',
      texto: 'Prueba a multiplicar: `expr 6 * 7`. Falla. Ahora, con una barra delante del asterisco: `expr 6 \\* 7`.',
      explicacion:
        'El `*` es un comodín: bash lo cambió por **los nombres de los ficheros** de esta carpeta, y `expr` no supo qué hacer con ellos.\n\nLa barra `\\` le dice a bash: «este, ni lo toques». Se llama **escapar** un carácter.',
      comandoSugerido: 'expr 6 \\* 7',
      solucion: { comandos: ['expr 6 * 7', 'expr 6 \\* 7'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Sin barra, falla', t: 'ran', patron: r`^expr\s+6\s+\*\s+7$`, salida: 'error' },
          { nombre: 'Con barra, 42', t: 'ran', patron: r`^expr\s+6\s+(\\\*|'\*'|"\*")\s+7$`, salida: r`^42$` },
        ],
      },
    },
    {
      id: 'm15-t4',
      titulo: 'Guardar el resultado',
      texto: 'Para guardar **lo que dice una orden** en una variable, se encierra entre acentos graves (la tecla que hay a la derecha de la P):\n```\nresta=`expr 10 - 4`\necho $resta\n```',
      explicacion:
        'Bash hace primero lo que hay entre los acentos y pone el resultado en su lugar. Vale para cualquier orden, no solo para `expr`.\n\nNo son comillas simples. Con comillas simples guardarías el texto «expr 10 - 4», que no es lo mismo.',
      comandoSugerido: 'resta=`expr 10 - 4`',
      solucion: { comandos: ['resta=`expr 10 - 4`', 'echo $resta'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Resultado guardado', t: 'ran', patron: '^resta=(`expr\\s+10\\s+-\\s+4`|\\$\\(expr\\s+10\\s+-\\s+4\\))$' },
          { nombre: 'Un 6', t: 'ran', patron: r`^echo\s.*\$\{?resta`, salida: r`^6$` },
        ],
      },
    },
    {
      id: 'm15-t5',
      titulo: '$(( )): más cómodo',
      texto: 'Hay otra forma, sin `expr`, sin barras y sin acentos: `echo $((6 * 7))`. Los espacios de dentro dan igual.',
      explicacion:
        'Entre dobles paréntesis, el `*` es solo un «por». Y a las variables no les hace falta el `$`: con `x=5`, `$((x * 2))` son 10.\n\nExiste también `$[6 * 7]`, más antigua. La verás en scripts viejos; en los tuyos, usa los paréntesis.',
      comandoSugerido: 'echo $((6 * 7))',
      validador: { t: 'ran', patron: r`^echo\s+["']?\$(\(\(|\[)\s*6\s*\*\s*7`, salida: r`^42$` },
    },
    {
      id: 'm15-t6',
      titulo: 'Una sumadora',
      texto: 'Únelo todo. Crea `suma.sh` con `nano` y ejecútalo con `bash suma.sh`:\n```\n#!/bin/bash\nread -p "Primer número: " a\nread -p "Segundo número: " b\nsuma=`expr $a + $b`\necho "La suma es $suma"\n```',
      explicacion: 'Pregunta, calcula, guarda y contesta. Casi todos los programas del mundo hacen eso, con más botones.',
      comandoSugerido: 'nano suma.sh',
      solucion: { comandos: ['nano suma.sh', 'bash suma.sh'], ficheros: { [`${N}/suma.sh`]: SUMA }, respuestas: ['9', '9'] },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Suma bien', t: 'script', ruta: `${N}/suma.sh`, casos: [{ stdin: ['12', '30'], salidaEsperada: ['La suma es 42'], modo: 'contiene' }] },
          { nombre: 'Ejecutada', t: 'ran', patron: r`^(bash\s+|\./)suma\.sh$`, salida: 'La suma es' },
        ],
      },
    },
    {
      id: 'm15-t7',
      titulo: 'bash -x: paso a paso',
      texto: '`termometro.sh` no da error, pero dice algo raro. Compruébalo con `bash termometro.sh` y después míralo por dentro: `bash -x termometro.sh`.',
      explicacion:
        'Cada línea con un `+` es una orden **justo antes de hacerse**, con las variables ya cambiadas por su valor. Calcula bien el 38, pero en el `echo` ya no está: pone `$fiebres`, con una **s** de más.\n\nUna variable que no existe no da error. Vale vacío y se calla.',
      comandoSugerido: 'bash -x termometro.sh',
      solucion: { comandos: ['bash termometro.sh', 'bash -x termometro.sh'] },
      validador: { t: 'ran', patron: r`^bash\s+-x\s+(\./)?termometro\.sh$`, salida: r`^\+ fiebre=38` },
    },
    {
      id: 'm15-t8',
      titulo: 'bash -v',
      texto: 'La otra opción enseña el script **tal como está escrito**, línea a línea, según lo va leyendo: `bash -v termometro.sh`.',
      explicacion: '`-v` te dice **por dónde va**; `-x`, **con qué valores**. Para encontrar un fallo, casi siempre ayuda más la `-x`. Listo para los retos.',
      comandoSugerido: 'bash -v termometro.sh',
      validador: { t: 'ran', patron: r`^bash\s+-v\s+(\./)?termometro\.sh$` },
    },
  ],
  retos: [
    {
      id: 'm15-r1',
      titulo: 'Metros cuadrados',
      enunciado: 'Escribe `area.sh`. Recibe **dos parámetros**, el ancho y el largo, y dice lo que mide la sala. Con `bash area.sh 6 7`:\n```\nArea: 42\n```',
      validador: {
        t: 'script',
        ruta: `${N}/area.sh`,
        casos: [
          { args: ['6', '7'], salidaEsperada: ['Area: 42'], modo: 'igual' },
          { args: ['12', '3'], salidaEsperada: ['Area: 36'], modo: 'igual' },
        ],
      },
      pista1: 'Hay que multiplicar `$1` por `$2`. Con dobles paréntesis te ahorras la barra.',
      pista2: 'Dentro de `area.sh`:\n```\n#!/bin/bash\necho "Area: $(($1 * $2))"\n```',
      solucion: { comandos: ['nano area.sh'], ficheros: { [`${N}/area.sh`]: texto('#!/bin/bash', 'echo "Area: $(($1 * $2))"') } },
    },
    {
      id: 'm15-r2',
      titulo: 'El doble',
      enunciado: '`doble.sh` tendría que calcular el doble del número que le des, y no lo consigue. Arréglalo **sin dejar de usar** `expr`.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Calcula el doble', t: 'script', ruta: `${N}/doble.sh`, casos: [{ args: ['21'], salidaEsperada: ['El doble de 21 es 42'], modo: 'igual' }, { args: ['8'], salidaEsperada: ['El doble de 8 es 16'], modo: 'igual' }] },
          { nombre: 'Sigue usando expr', t: 'fs', asserts: [{ contenido: `${N}/doble.sh`, contiene: 'expr' }] },
        ],
      },
      pista1: 'Ejecútalo con `bash doble.sh 21`. ¿Te suena ese error? Hay un comodín suelto.',
      pista2: 'En la línea 3, pon una barra delante del asterisco:\n```\ndoble=`expr $1 \\* 2`\n```',
      solucion: { comandos: ['bash doble.sh 21', 'nano doble.sh'], ficheros: { [`${N}/doble.sh`]: texto('#!/bin/bash', '# Calcula el doble de un número', 'doble=`expr $1 \\* 2`', 'echo "El doble de $1 es $doble"') } },
    },
    {
      id: 'm15-r3',
      titulo: 'Reparto de filetes',
      enunciado: 'Escribe `reparto.sh`. Pregunta cuántos **filetes** hay y después cuántas **personas**. Contesta con los enteros que tocan a cada una y los que sobran. Con 17 y 5:\n```\nTocan a 3\nSobran 2\n```',
      validador: {
        t: 'script',
        ruta: `${N}/reparto.sh`,
        casos: [
          { stdin: ['17', '5'], salidaEsperada: ['Tocan a 3', 'Sobran 2'], modo: 'contiene' },
          { stdin: ['20', '4'], salidaEsperada: ['Tocan a 5', 'Sobran 0'], modo: 'contiene' },
        ],
      },
      pista1: 'Una división entera y un resto, con los mismos dos números.',
      pista2: 'Dentro de `reparto.sh`:\n```\n#!/bin/bash\nread -p "Filetes: " f\nread -p "Personas: " p\necho "Tocan a $((f / p))"\necho "Sobran $((f % p))"\n```',
      solucion: { comandos: ['nano reparto.sh'], ficheros: { [`${N}/reparto.sh`]: texto('#!/bin/bash', 'read -p "Filetes: " f', 'read -p "Personas: " p', 'echo "Tocan a $((f / p))"', 'echo "Sobran $((f % p))"') } },
    },
    {
      id: 'm15-r4',
      titulo: 'Bajar la fiebre',
      enunciado: 'Recorre `termometro.sh` paso a paso y corrígelo para que diga la temperatura: `Sati está a 38 grados`. Tiene que seguir **calculándola**.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Recorrido paso a paso', t: 'ran', patron: r`^bash\s+-x\w*\s+(\./)?termometro\.sh$` },
          { nombre: 'Temperatura correcta', t: 'script', ruta: `${N}/termometro.sh`, casos: [{ salidaEsperada: ['Sati está a 38 grados'], modo: 'igual' }] },
          { nombre: 'Calculada, no escrita', t: 'fs', asserts: [{ contenido: `${N}/termometro.sh`, regex: r`grados \+ 2`, noContiene: '38' }] },
        ],
      },
      pista1: 'Compara el nombre de la variable en la línea en la que se guarda y en la que se usa.',
      pista2: 'Escribe `bash -x termometro.sh` y `nano termometro.sh`. En la última línea, cambia `$fiebres` por `$fiebre`.',
      solucion: { comandos: ['bash -x termometro.sh', 'nano termometro.sh'], ficheros: { [`${N}/termometro.sh`]: TERMOMETRO.replace('$fiebres', '$fiebre') } },
    },
    {
      id: 'm15-r5',
      titulo: 'Cuarenta y tres ciclos',
      enunciado: 'Escribe `tiempo.sh`. Recibe un número de **minutos** y dice cuántas horas y minutos son. Con 135:\n```\n2 horas y 15 minutos\n```',
      validador: {
        t: 'script',
        ruta: `${N}/tiempo.sh`,
        casos: [
          { args: ['135'], salidaEsperada: ['2 horas y 15 minutos'], modo: 'igual' },
          { args: ['60'], salidaEsperada: ['1 horas y 0 minutos'], modo: 'igual' },
        ],
      },
      pista1: 'Las horas son los minutos entre 60. Los que quedan son el resto de esa misma división.',
      pista2: 'Dentro de `tiempo.sh`:\n```\n#!/bin/bash\nhoras=$(($1 / 60))\nminutos=$(($1 % 60))\necho "$horas horas y $minutos minutos"\n```',
      solucion: { comandos: ['nano tiempo.sh'], ficheros: { [`${N}/tiempo.sh`]: texto('#!/bin/bash', 'horas=$(($1 / 60))', 'minutos=$(($1 % 60))', 'echo "$horas horas y $minutos minutos"') } },
    },
    {
      id: 'm15-r6',
      titulo: 'Jefe: la línea que sobra',
      jefe: true,
      explorar: true,
      enunciado:
        'Alguien ha escrito dentro de `sati.sh`. El total bueno es **81** y ahora sale otra cosa.\n1. Recórrelo **paso a paso** y encuentra dónde se tuerce.\n2. Guarda en `intrusa.txt` la línea culpable, tal como está escrita. Solo la orden, sin su comentario.\n3. **Quítala** de `sati.sh`. Las demás, ni una coma.\n4. Comprueba que vuelve a salir 81.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Recorrido paso a paso', t: 'ran', patron: r`^bash\s+-x\w*\s+(\./)?sati\.sh$` },
          { nombre: 'Línea culpable', t: 'fs', asserts: [{ contenido: `${N}/intrusa.txt`, regex: r`^\s*b=\$\(\(b \+ 909\)\)\s*$` }] },
          { nombre: 'Sati, sin la línea', t: 'fs', asserts: [{ contenido: `${N}/sati.sh`, noContiene: '909', regex: r`x=7\s+y=2[\s\S]*a \* 10[\s\S]*b - a[\s\S]*Vuelvo en un rato` }] },
          { nombre: 'El total es 81', t: 'script', ruta: `${N}/sati.sh`, casos: [{ salidaEsperada: ['Total: 81', 'Vuelvo en un rato'], modo: 'igual' }] },
        ],
      },
      pista1: 'En la traza, `b` vale 90 y de pronto 999. Mira qué línea hace ese salto. Tiene un número muy de la casa, y `grep` la puede copiar por ti.',
      pista2: 'Escribe `bash -x sati.sh`, `grep 909 sati.sh > intrusa.txt`, `nano sati.sh` para borrar esa línea y su comentario, y `bash sati.sh`.',
      solucion: { comandos: ['bash -x sati.sh', 'grep 909 sati.sh > intrusa.txt', 'nano sati.sh', 'bash sati.sh'], ficheros: { [`${N}/sati.sh`]: SATI(false) } },
    },
  ],
};
