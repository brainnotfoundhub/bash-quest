// Estilo «La nave»: escenas muy cortas de la tripulación al empezar y al terminar cada misión.
// Pocas líneas a propósito: es ambientación, no lectura obligatoria (Espacio o Intro las pasan).

import type { IdAvatar } from '../avatar/personajes';

export type IdPersonaje = 'morfeo' | 'tanque' | 'trinity' | 'switch' | 'apoc' | 'mouse' | 'cypher';

export const PERSONAJES: Record<IdPersonaje, { nombre: string; avatar: IdAvatar }> = {
  morfeo: { nombre: 'Morfeo', avatar: 'morfeo' },
  tanque: { nombre: 'Tanque', avatar: 'tanque' },
  trinity: { nombre: 'Trinity', avatar: 'trinity' },
  switch: { nombre: 'Switch', avatar: 'switch' },
  apoc: { nombre: 'Apoc', avatar: 'apoc' },
  mouse: { nombre: 'Mouse', avatar: 'mouse' },
  cypher: { nombre: 'Cypher', avatar: 'cypher' },
};

export interface Linea {
  quien: IdPersonaje;
  texto: string;
}

export interface Escena {
  inicio: Linea[];
  /** A mitad de los retos. */
  interrupcion: Linea[];
  fin: Linea[];
  /** Lo que se descubre del intruso: sale en el resultado. */
  pista: string;
}

/** «El polizón»: escenas por número de misión. Neo es el alumno y nunca habla. */
export const HISTORIA: Record<number, Escena> = {
  1: {
    inicio: [
      { quien: 'morfeo', texto: 'Si tomas la pastilla azul, vuelves a tu escritorio y sigues creyendo que reiniciar lo arregla todo. Si tomas la roja…' },
      { quien: 'mouse', texto: '¿La azul trae pantallazo incluido?' },
      { quien: 'morfeo', texto: '…te enseño Linux. Y a él, los modales.' },
      { quien: 'mouse', texto: 'Vale, vale. ¿Dónde está el botón de Inicio?' },
      { quien: 'trinity', texto: 'No intentes encontrar el botón. Es imposible. Intenta comprender la verdad.' },
      { quien: 'mouse', texto: '¿Qué verdad?' },
      { quien: 'trinity', texto: 'Que no hay botón.' },
      { quien: 'tanque', texto: 'Neo, cuidado con las mayúsculas. Para este sistema, «Neo» y «neo» son dos personas que no se conocen.' },
    ],
    interrupcion: [
      { quien: 'morfeo', texto: '¿Quién eres, Neo? Hay quien tarda una vida entera en responder a esa pregunta.' },
      { quien: 'tanque', texto: '`whoami` tarda un milisegundo, capitán.' },
      { quien: 'morfeo', texto: 'Le quitas toda la poesía a mi trabajo.' },
    ],
    fin: [
      { quien: 'tanque', texto: 'Enhorabuena. El sistema te habla y tú le entiendes. Hay matrimonios que no llegan a eso.' },
      { quien: 'trinity', texto: 'Mirad esto. Última conexión: anoche.' },
      { quien: 'morfeo', texto: 'Imposible. Nadie vivo conoce este lugar.' },
      { quien: 'trinity', texto: 'Nadie vivo. Interesante elección de palabras.' },
    ],
    pista: 'Alguien se conectó al Nodo Cero la noche anterior a nuestra llegada.',
  },
  2: {
    inicio: [
      { quien: 'tanque', texto: 'Esto es una ciudad hundida con una sola entrada: /. Todo cuelga de ahí.' },
      { quien: 'mouse', texto: '¿Un árbol que cuelga hacia abajo?' },
      { quien: 'tanque', texto: 'Lo dibujó un informático. No había visto muchos árboles.' },
      { quien: 'mouse', texto: '¿Y la unidad C:?' },
      { quien: 'trinity', texto: 'Está al lado del botón de Inicio.' },
      { quien: 'tanque', texto: 'Fíjate en la barra, Neo. Aquí se inclina hacia el otro lado, como tú cuando esquivas balas.' },
    ],
    interrupcion: [
      { quien: 'mouse', texto: 'Me he perdido. ¿Dónde estoy?' },
      { quien: 'tanque', texto: '`pwd`. Y si te pierdes del todo, `cd` a secas te lleva a casa.' },
      { quien: 'mouse', texto: 'Ojalá funcionara los sábados por la noche.' },
    ],
    fin: [
      { quien: 'trinity', texto: 'Un directorio que se llama «C:». En Linux.' },
      { quien: 'mouse', texto: '¡Lo sabía!' },
      { quien: 'trinity', texto: 'Está vacío. Alguien lo creó a mano. Alguien que buscaba lo mismo que tú y no lo encontró.' },
      { quien: 'tanque', texto: 'O sea, que el intruso viene de Windows.' },
      { quien: 'mouse', texto: '¿Por qué me miráis todos a mí?' },
    ],
    pista: 'El intruso piensa en Windows. Echaba de menos la unidad C: y se fabricó una.',
  },
  3: {
    inicio: [
      { quien: 'switch', texto: 'Necesitamos un refugio. Paredes, salas, un sitio donde Mouse no toque nada.' },
      { quien: 'morfeo', texto: 'Aquí no hay ladrillos, Neo. Solo hay que creer que la sala existe.' },
      { quien: 'tanque', texto: 'Y escribir `mkdir`. Sobre todo escribir `mkdir`.' },
      { quien: 'switch', texto: '¿Y si quiero una sala dentro de otra que todavía no existe?' },
      { quien: 'tanque', texto: 'Con `-p` levanta también las de encima. La p viene de parents. Hasta los directorios necesitan padres.' },
    ],
    interrupcion: [
      { quien: 'mouse', texto: 'He borrado una sala con `rm -r`. ¿Dónde está la papelera?' },
      { quien: 'switch', texto: '…' },
      { quien: 'tanque', texto: 'Mouse, aquí no hay papelera. Hay arrepentimiento.' },
    ],
    fin: [
      { quien: 'apoc', texto: 'Qué raro. Acabo de ver «Nueva carpeta». Y luego otra igual: «Nueva carpeta (2)».' },
      { quien: 'trinity', texto: '¿La misma, u otra igual?' },
      { quien: 'apoc', texto: 'Déjà vu.' },
      { quien: 'trinity', texto: 'Un déjà vu es un fallo en Matrix. Ocurre cuando cambian algo. O cuando alguien no sabe ponerle nombre a las cosas.' },
    ],
    pista: 'Alguien más está construyendo aquí dentro, y no se le da bien elegir nombres.',
  },
  4: {
    inicio: [
      { quien: 'apoc', texto: 'Los agentes están quemando la nave vieja. Hay que traerse los ficheros ya.' },
      { quien: 'tanque', texto: '`cp` copia, `mv` se lo lleva. Y `cat` te lo enseña.' },
      { quien: 'mouse', texto: '¿cat? ¿Hay un gato?' },
      { quien: 'trinity', texto: 'Si ves pasar un gato negro dos veces, avisa. Si no, es solo una orden.' },
      { quien: 'apoc', texto: '¿Y para cambiarle el nombre a un fichero?' },
      { quien: 'tanque', texto: 'También `mv`. Aquí cambiar de nombre es mudarse sin salir de casa.' },
    ],
    interrupcion: [
      { quien: 'mouse', texto: 'Una pregunta teórica. Si alguien hubiera escrito `rm` con un asterisco suelto…' },
      { quien: 'apoc', texto: '¿Cómo de teórica?' },
      { quien: 'mouse', texto: 'Ya nada. Ha dejado de haber ficheros sobre los que teorizar.' },
    ],
    fin: [
      { quien: 'trinity', texto: 'Un fichero que empieza por punto. Aquí esos no se ven a simple vista: hay que pedir `ls -a`.' },
      { quien: 'tanque', texto: '¿Ese es todo el escondite? ¿Un punto?' },
      { quien: 'trinity', texto: 'A Mouse le habría bastado. Se llama `.diario`: «Ciclo 43. Sigue sin abrirme nadie».' },
      { quien: 'morfeo', texto: 'No parece un espía.' },
      { quien: 'trinity', texto: 'No. Parece alguien que espera.' },
    ],
    pista: 'Un diario oculto. «Ciclo 43. Sigue sin abrirme nadie».',
  },
  5: {
    inicio: [
      { quien: 'trinity', texto: 'El nombre del intruso está ahí dentro. Hay que leerlo todo.' },
      { quien: 'mouse', texto: 'Yo he visto a Cypher leer el código de Matrix en una pantalla. Decía que ya no veía el código: veía filetes.' },
      { quien: 'trinity', texto: 'Cypher no usaba `grep`. Por eso tardaba tanto.' },
      { quien: 'tanque', texto: 'Conecta una orden con otra mediante una tubería, Neo. La salida de una es la entrada de la siguiente.' },
      { quien: 'morfeo', texto: 'Así funciona también el destino.' },
      { quien: 'tanque', texto: 'El destino no se puede ordenar con `sort`, capitán.' },
    ],
    interrupcion: [
      { quien: 'mouse', texto: 'Guardé el informe con `>`. Luego guardé la segunda parte con `>`.' },
      { quien: 'tanque', texto: 'Entonces ahora tienes una magnífica segunda parte.' },
      { quien: 'trinity', texto: 'Dos flechas añaden. Una olvida.' },
    ],
    fin: [
      { quien: 'trinity', texto: 'Lo tengo. Siempre a la misma hora: las 9:09. Siempre desde el mismo puesto.' },
      { quien: 'tanque', texto: '¿De quién?' },
      { quien: 'trinity', texto: 'Cypher.' },
      { quien: 'cypher', texto: 'Puedo explicarlo.' },
      { quien: 'morfeo', texto: 'Nadie que diga eso puede explicarlo.' },
    ],
    pista: 'La señal entra cada día a las 9:09 desde el puesto de Cypher.',
  },
};

/** Tanque explica el rastreo antes de los retos de una misión que lo tiene. */
export const LINEAS_RASTREO: Linea[] = [
  {
    quien: 'tanque',
    texto: 'Cuidado: ahora los agentes escuchan. Cada fallo sube el **rastreo** y la pantalla se pone naranja. Cada reto superado lo baja.',
  },
  { quien: 'tanque', texto: 'Si te localizan, te saco y repites ese reto. No hay reloj: piensa con calma antes de pulsar Enter.' },
];

/** Tanque, cuando el rastreo llega al máximo. */
export const LINEA_LOCALIZADO: Linea = {
  quien: 'tanque',
  texto: '¡Te han localizado! Te he sacado a tiempo. Este reto empieza de nuevo y ya no hay rastro de ti. Los retos superados siguen siendo tuyos.',
};

/** Morfeo antes de La Prueba. */
export const LINEA_PRUEBA: Linea = {
  quien: 'morfeo',
  texto: 'Ha llegado la hora. Ahí dentro nadie puede ayudarte: solo tú y la consola.',
};
