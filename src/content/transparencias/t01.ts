import { type Transparencias, consola, dos, nota, piezas, pregunta, rotulo, tarjetas } from './tipos';

export const t01: Transparencias = {
  mision: 1,
  objetivo: 'Hoy aprendéis a dar órdenes a un Linux y a pedirle ayuda.',
  notasPortada: 'Pregunta para empezar: ¿**dónde habéis usado Linux** hoy sin saberlo? El móvil Android, el router de casa y casi todas las webs que habéis abierto.',
  diapos: [
    {
      titulo: 'Leer el prompt',
      cuerpo: [
        piezas(['neo', 'orden', 'Usuario', 'Quién eres'], ['@nave', 'texto', 'Equipo', 'Dónde has entrado'], [':~', 'ruta', 'Directorio', '~ es tu casa'], ['$', 'opcion', 'Usuario normal', 'Espera tu orden']),
        nota('Mientras una orden trabaja, el prompt **no sale**.'),
      ],
      notas: 'Compáralo con `C:\\Users\\Alumno>`: allí solo dice dónde estás. Aquí, además, **quién** eres y **en qué equipo**.\n\nPregunta: ¿por qué importa el nombre del equipo? Porque un administrador tiene abiertas varias terminales, cada una en un servidor.',
    },
    {
      titulo: 'Las primeras órdenes',
      cuerpo: [
        consola('neo@nave:~$ echo Hola   Neo', 'Hola Neo', 'neo@nave:~$ echo "Hola   Neo"', 'Hola   Neo', 'neo@nave:~$ whoami', 'neo'),
        nota('Los espacios **separan palabras**. Las comillas los protegen.'),
      ],
      notas: 'Antes del segundo clic, pregunta: ¿**cuántos espacios** saldrán?\n\nEs la primera regla de bash: él lee la línea antes que la orden y la parte por los espacios.',
    },
    {
      titulo: 'Las mayúsculas cuentan',
      cuerpo: [
        consola('neo@nave:~$ ECHO hola', 'ECHO: no se encontró la orden', 'neo@nave:~$ echo hola', 'hola'),
        pregunta('En CMD, ¿qué habría pasado con ECHO?', 'Habría funcionado: a Windows le dan igual las mayúsculas.'),
      ],
      notas: 'Es **el error más repetido** de las primeras semanas. Pasa con las órdenes, con las opciones y con los nombres de los ficheros.',
    },
    {
      titulo: 'Fechas y varias órdenes',
      cuerpo: [
        dos(rotulo('Un mes concreto', consola('$ cal 2 2027', '    Febrero 2027', 'do lu ma mi ju vi sá', '    1  2  3  4  5  6', '…')), rotulo('Dos órdenes, un Enter', consola('$ whoami ; date', 'neo', '…'))),
        nota('El `;` **separa órdenes**. Si la primera falla, la segunda se ejecuta igual.'),
      ],
      notas: 'En `cal`, primero el mes y luego el año. ¿Y si ponemos **un solo número**? Lo entiende como año y salen los doce meses.\n\nLa semana empieza en domingo: que no se despisten al leer la columna.',
    },
    {
      titulo: 'Pedir ayuda',
      cuerpo: [
        tarjetas(['help echo', 'Órdenes de dentro de bash', 'echo, cd, pwd, exit'], ['date --help', 'Resumen de un programa', 'Como el /? de CMD'], ['man date', 'Manual completo', 'Se sale con la tecla q']),
        nota('**Tab** termina las palabras por ti. Si no completa, es que algo no existe.'),
      ],
      notas: 'Haz una demostración de `man date`: baja, sube y sal con **q**. Quedarse atrapado en el manual es un clásico.\n\nNadie se sabe todas las opciones de memoria. Lo que se aprende es a **buscarlas**.',
    },
  ],
  ordenes: {
    echo: 'Escribe un texto en pantalla',
    whoami: 'Con qué usuario estás',
    date: 'Fecha y hora',
    cal: 'Calendario',
    ';': 'Separa dos órdenes en una línea',
    Tab: 'Termina la palabra por ti',
    help: 'Ayuda de las órdenes de bash',
    '--help': 'Resumen de cualquier programa',
    man: 'Manual completo (se sale con q)',
    clear: 'Limpia la pantalla',
    exit: 'Cierra la terminal',
  },
  repaso: [
    ['Queréis saber con qué usuario habéis entrado', 'whoami'],
    ['Queréis ver el calendario de mayo de 2027', 'cal 5 2027'],
    ['Queréis la fecha y, en la misma línea, vuestro usuario', 'date ; whoami'],
    ['Queréis un resumen de las opciones de cal', 'cal --help'],
    ['Queréis leer el manual de date', 'man date'],
    ['Queréis limpiar la pantalla', 'clear'],
  ],
};
