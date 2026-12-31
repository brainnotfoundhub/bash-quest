import { conCasa } from './sistema';
import { type MissionDef, r } from './types';

// Misión 1 · Despertar
export const m01: MissionDef = {
  id: 'm01',
  numero: 1,
  titulo: 'Despertar',
  introduccion: 'Has entrado en el Nodo Cero, un Linux que nadie visita. No hay ventanas ni ratón: solo tú y la terminal.',
  comandosNuevos: ['echo', 'whoami', 'date', 'cal', ';', 'Tab', 'help', '--help', 'man', 'clear', 'exit'],
  cwdInicial: '/home/neo',
  baseFs: conCasa({ Documentos: {}, Descargas: {} }),
  tutorial: [
    {
      id: 'm01-t0',
      titulo: 'Qué es la terminal',
      informativo: true,
      texto:
        'Esto es una **terminal** de Linux: escribes una orden, pulsas Enter y el sistema responde. El programa que lee tus órdenes se llama **bash**; hace el mismo trabajo que CMD en Windows. En un Ubuntu con escritorio se abre con `Ctrl+Alt+T`.',
    },
    {
      id: 'm01-t0p',
      titulo: 'El prompt',
      informativo: true,
      texto:
        'La línea `neo@nave:~$` es el **prompt**. Se lee por partes:\n\n`neo` es tu **usuario** y `nave`, el nombre del **equipo**. La `@` se lee «en»: Neo en la nave.\n`~` es **dónde estás**. Esa virgulilla es la abreviatura de tu carpeta personal.\n`$` dice que eres un usuario **normal** y que bash espera tu orden.\n\nMientras una orden trabaja, el prompt no sale. Cuando vuelve, ya puedes escribir otra.',
    },
    {
      id: 'm01-t0a',
      titulo: 'Cómo es una orden',
      informativo: true,
      texto:
        'Casi todas las órdenes siguen el mismo esquema, con las partes separadas por **espacios**:\n\n```\norden -opciones argumentos\n```\n**Orden**: qué quieres hacer.\n**Opciones**: cambian cómo lo hace. Empiezan por un guion, `-`, y no por `/` como en CMD.\n**Argumentos**: sobre qué lo hace. Puede no haber ninguno.\n\nY una diferencia importante con Windows: aquí **las mayúsculas cuentan**. `date` y `Date` no son lo mismo.',
    },
    {
      id: 'm01-t1',
      titulo: 'echo',
      texto: '`echo` repite en pantalla lo que le escribas detrás. Parece poca cosa, pero es la voz de todos los scripts. Escribe `echo Hola Neo`.',
      explicacion:
        '`echo` es la orden y `Hola` y `Neo` son sus dos argumentos. Si pones varios espacios entre ellos, bash los reduce a uno, porque para él solo separan palabras. Para que respete los espacios, escribe el texto **entre comillas**: `echo "Hola   Neo"`.',
      comandoSugerido: 'echo Hola Neo',
      validador: { t: 'ran', patron: r`^echo\s+\S`, salida: r`^Hola +Neo$` },
    },
    {
      id: 'm01-t2',
      titulo: 'whoami',
      texto: 'Pregúntale al sistema quién eres. En inglés es *who am I*, todo junto: escribe `whoami`.',
      explicacion:
        'Eres `neo`, el mismo nombre que sale al principio del prompt. En un equipo con varios usuarios, o cuando administras un servidor a distancia, es lo primero que conviene comprobar: según quién seas, podrás hacer unas cosas u otras.',
      comandoSugerido: 'whoami',
      validador: { t: 'ran', patron: r`^whoami$` },
    },
    {
      id: 'm01-t3',
      titulo: 'date',
      texto: '`date` muestra la fecha y la hora del equipo. Escríbelo.',
      explicacion:
        'De izquierda a derecha: día de la semana, día, mes, año, hora y **zona horaria** (en España, `CET` en invierno y `CEST` en verano). Al contrario que en CMD, `date` solo no pide una fecha nueva: se limita a enseñarla.',
      comandoSugerido: 'date',
      validador: { t: 'ran', patron: r`^date$` },
    },
    {
      id: 'm01-t4',
      titulo: 'cal',
      texto: '`cal` dibuja el calendario de este mes. Si le das un mes y un año, dibuja ese. Mira en qué cae el 28 de febrero de 2027: escribe `cal 2 2027`.',
      explicacion:
        '`2` y `2027` son dos argumentos, en ese orden: primero el **mes** y después el **año**. Con un solo número, `cal 2027`, entiende que es el año y dibuja los doce meses. Aquí las semanas empiezan en domingo (`do`).',
      comandoSugerido: 'cal 2 2027',
      validador: { t: 'out', contiene: 'Febrero 2027', ambito: 'ultimo' },
    },
    {
      id: 'm01-t5',
      titulo: 'Mayúsculas y minúsculas',
      texto: 'Vamos a equivocarnos a propósito. Escribe `Date`, con mayúscula, y lee lo que responde.',
      explicacion:
        '**Orden no encontrada**: para Linux, `Date` no es `date`. En este caso el sistema propone órdenes que se escriben parecido, y entre ellas está la buena. Cuando veas este mensaje, revisa tres cosas: las mayúsculas, las letras y los espacios.',
      comandoSugerido: 'Date',
      validador: { t: 'ran', patron: r`^[A-Z]\w*$`, salida: 'no (encontrada|se encontró)' },
    },
    {
      id: 'm01-t6',
      titulo: 'Dos órdenes en una línea',
      texto: 'Con un punto y coma puedes escribir varias órdenes en la misma línea. Se ejecutan una detrás de otra. Escribe `whoami ; date`.',
      explicacion: 'Primero ha salido tu usuario y después la fecha, en el orden en que las escribiste. El `;` solo separa: si la primera orden falla, la segunda se ejecuta igual.',
      comandoSugerido: 'whoami ; date',
      validador: { t: 'ran', patron: r`^whoami\s*;\s*date\s*;?$` },
    },
    {
      id: 'm01-t7',
      titulo: 'La tecla Tab',
      texto:
        'No lo escribas todo: escribe solo `whoa` y pulsa la tecla **Tab** (a la izquierda de la Q). Bash termina la palabra por ti. Después, pulsa Enter.\n\nSi hay varias posibilidades, el primer Tab no hace nada y el segundo te las enseña. Pruébalo con `who`.',
      explicacion:
        'Tab ahorra tiempo, pero sobre todo **evita errores**: si bash completa el nombre, es que existe. Con ficheros y carpetas funciona igual. Y con las flechas arriba y abajo recuperas las órdenes que ya has escrito.',
      comandoSugerido: 'whoami',
      validador: { t: 'ran', patron: r`^whoami$` },
    },
    {
      id: 'm01-t8',
      titulo: 'help',
      texto:
        'Algunas órdenes van **dentro** de bash, y `help` las explica. Sin nada detrás, da la lista entera; con un nombre, la ayuda de esa orden. Escribe `help echo`.',
      explicacion:
        'La primera línea dice **cómo se escribe**: `echo [-neE] [arg ...]`. Lo que va entre corchetes es **opcional** y los puntos suspensivos quieren decir «los que quieras». Verás ese mismo esquema en la ayuda de todas las órdenes.',
      comandoSugerido: 'help echo',
      validador: { t: 'ran', patron: r`^help\s+echo$` },
    },
    {
      id: 'm01-t9',
      titulo: '--help',
      texto: 'Las demás órdenes son programas aparte, y casi todos responden a la opción `--help`. Es lo que en CMD era `/?`. Escribe `date --help`.',
      explicacion:
        'Es larga: sube con la rueda del ratón para ver el principio. Arriba está cómo se escribe y después, una lista de opciones. Muchas tienen dos formas: la **corta**, con un guion y una letra, y la **larga**, con dos guiones y una palabra.\n\nMás abajo están los formatos: con `+` y esos códigos, `date` enseña solo la parte que pidas. Por ejemplo, `date +%Y` da el año.',
      comandoSugerido: 'date --help',
      validador: { t: 'ran', patron: r`^date\s+--help$` },
    },
    {
      id: 'm01-t10',
      titulo: 'man',
      texto:
        '`man` abre el **manual** completo de una orden, a toda pantalla y normalmente en inglés. Escribe `man date`. Dentro, muévete con las **flechas** o con **Espacio**, y sal con la tecla **q**.',
      explicacion:
        'Al pulsar `q` ha vuelto la pantalla de antes. Recuérdalo, porque es la duda más repetida de Linux: **del manual se sale con q**. Resumen: `help` para las órdenes de bash, `--help` para un repaso rápido y `man` para todo el detalle.',
      comandoSugerido: 'man date',
      solucion: { comandos: ['man date'], respuestas: [' ', 'q'] },
      validador: { t: 'ran', patron: r`^man\s+(1\s+)?date$` },
    },
    {
      id: 'm01-t11',
      titulo: 'clear',
      texto: 'La pantalla está llena. `clear` la deja limpia. Escríbelo.',
      explicacion: 'Es el `cls` de Windows. Solo quita el texto de la pantalla: no borra ficheros ni las órdenes que recuperas con las flechas. En una terminal de verdad, `Ctrl+L` hace casi lo mismo.',
      comandoSugerido: 'clear',
      validador: { t: 'ran', patron: r`^clear$` },
    },
    {
      id: 'm01-t12',
      titulo: 'exit',
      texto:
        'Por último, `exit` **cierra la terminal**. Aquí cierra la misión y te devuelve al mapa, con tu avance guardado. Escríbelo para practicar: esta vez **no sales**, porque te quedan los retos. A partir de aquí, sí te sacará.',
      explicacion: 'En un equipo de verdad se habría cerrado la ventana. Ya sabes hablar con el sistema, preguntarle quién eres y pedir ayuda. Ahora, los retos.',
      comandoSugerido: 'exit',
      validador: { t: 'ran', patron: r`^exit$` },
    },
  ],
  retos: [
    {
      id: 'm01-r1',
      titulo: '¿Quién eres, Neo?',
      enunciado: 'Haz que el sistema te diga con qué usuario has entrado.',
      validador: { t: 'ran', patron: r`^whoami$` },
      pista1: 'En inglés se pregunta «who am I». Quita los espacios.',
      pista2: 'Escribe `whoami`.',
      solucion: { comandos: ['whoami'] },
    },
    {
      id: 'm01-r2',
      titulo: 'Señal en clave',
      enunciado: 'La nave solo reconoce la señal si lleva los huecos exactos. Muestra en pantalla esta línea, con **tres espacios** en medio:\n\n```\nEstoy   dentro\n```',
      validador: { t: 'out', regex: r`^Estoy   dentro$`, ambito: 'cualquiera' },
      pista1: 'Bash reduce los espacios seguidos a uno, salvo que el texto vaya protegido.',
      pista2: 'Pon el texto entre comillas: `echo "Estoy   dentro"`.',
      solucion: { comandos: ['echo "Estoy   dentro"'] },
    },
    {
      id: 'm01-r3',
      titulo: '¿Es bisiesto?',
      enunciado: 'Trinity necesita saber si **febrero de 2028** tiene 29 días. Muestra solo ese mes.',
      validador: { t: 'out', contiene: 'Febrero 2028', ambito: 'cualquiera' },
      pista1: 'La orden del calendario acepta dos números: el mes y el año.',
      pista2: 'Escribe `cal 2 2028`.',
      solucion: { comandos: ['cal 2 2028'] },
    },
    {
      id: 'm01-r4',
      titulo: 'Una sola línea',
      enunciado: 'Solo hay tiempo para pulsar Enter una vez. En **una sola línea**, muestra primero la fecha y después tu usuario.',
      validador: { t: 'ran', patron: r`^date\s*;\s*whoami\s*;?$` },
      pista1: 'Hay un signo que separa dos órdenes en la misma línea.',
      pista2: 'Escribe `date ; whoami`.',
      solucion: { comandos: ['date ; whoami'] },
    },
    {
      id: 'm01-r5',
      titulo: 'Consulta el manual',
      explorar: true,
      enunciado: 'Con `date +%Y` sale solo el año. Busca en la **ayuda** de `date` el código que da el **nombre completo del día de la semana** y muestra solo eso.',
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Ayuda de date consultada', t: 'ran', patron: r`^(date\s+--help|man\s+(1\s+)?date)$` },
          { nombre: 'Solo el día de la semana', t: 'ran', patron: r`^date\s`, salida: r`^(lunes|martes|miércoles|jueves|viernes|sábado|domingo)\s*$` },
        ],
      },
      pista1: 'Escribe `date --help` y baja hasta la lista de códigos que empiezan por `%`. Hay uno para el nombre corto y otro para el completo.',
      pista2: 'El código es `%A`, con mayúscula. Después de la ayuda, escribe `date +%A`.',
      solucion: { comandos: ['date --help', 'date +%A'] },
    },
    {
      id: 'm01-r6',
      titulo: 'Jefe: el primer contacto',
      jefe: true,
      reloj: '05/04/2027 21:15',
      enunciado:
        'El Nodo Cero pide que te identifiques antes de dejarte pasar. En este orden:\n1. Deja la pantalla **limpia**.\n2. En **una sola línea**, muestra el texto `Nodo Cero` y, después, tu **usuario**.\n3. Muestra la **fecha** en este formato exacto, sin nada más:\n\n```\n05/04/2027\n```\n4. Muestra el calendario de **marzo de 1999**: la contraseña es el día de la semana en que cayó el 31.\n5. Escribe esa contraseña con `echo`, en minúsculas y con su tilde si la lleva.',
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Pantalla limpia', t: 'ran', patron: r`^clear$` },
          { nombre: 'Texto y usuario en una línea', t: 'ran', patron: r`^echo\s.*;\s*whoami\s*;?$`, salida: r`^Nodo Cero\nneo$` },
          { nombre: 'Fecha con ese formato', t: 'ran', patron: r`^date\s`, salida: r`^05/04/2027$` },
          { nombre: 'Marzo de 1999', t: 'out', contiene: 'Marzo 1999', ambito: 'cualquiera' },
          { nombre: 'Contraseña', t: 'ran', patron: r`^echo\s`, salida: r`^miércoles$` },
        ],
      },
      pista1:
        'El formato de la fecha se hace con un `+` y los códigos de la ayuda: busca los del día, el mes y el año de cuatro cifras, y pon las barras entre ellos. En el calendario, la columna del 31 lleva arriba las dos primeras letras del día.',
      pista2: 'Escribe `clear`, `echo Nodo Cero ; whoami`, `date +%d/%m/%Y`, `cal 3 1999` y `echo miércoles`.',
      solucion: { comandos: ['clear', 'echo Nodo Cero ; whoami', 'date +%d/%m/%Y', 'cal 3 1999', 'echo miércoles'] },
    },
  ],
};
