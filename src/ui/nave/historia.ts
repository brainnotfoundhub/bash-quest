// Estilo «La nave»: escenas muy cortas de la tripulación al empezar y al terminar cada misión.
// Pocas líneas a propósito: es ambientación, no lectura obligatoria (Espacio o Intro las pasan).

import type { IdAvatar } from '../avatar/personajes';

export type IdPersonaje = 'morfeo' | 'tanque' | 'trinity' | 'switch' | 'apoc' | 'mouse' | 'cypher' | 'arquitecto' | 'smith' | 'cerrajero' | 'sati';

export const PERSONAJES: Record<IdPersonaje, { nombre: string; avatar: IdAvatar }> = {
  morfeo: { nombre: 'Morfeo', avatar: 'morfeo' },
  tanque: { nombre: 'Tanque', avatar: 'tanque' },
  trinity: { nombre: 'Trinity', avatar: 'trinity' },
  switch: { nombre: 'Switch', avatar: 'switch' },
  apoc: { nombre: 'Apoc', avatar: 'apoc' },
  mouse: { nombre: 'Mouse', avatar: 'mouse' },
  cypher: { nombre: 'Cypher', avatar: 'cypher' },
  arquitecto: { nombre: 'El Arquitecto', avatar: 'arquitecto' },
  smith: { nombre: 'Smith', avatar: 'smith' },
  cerrajero: { nombre: 'El Cerrajero', avatar: 'cerrajero' },
  sati: { nombre: 'Sati', avatar: 'sati' },
};

export interface Linea {
  quien: IdPersonaje;
  /** Aviso del sistema que se ve en ese momento, en mayúsculas. */
  rotulo?: string;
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
      { quien: 'morfeo', rotulo: 'BUSCANDO SEÑAL… NODO CERO ENCONTRADO', texto: 'Si tomas la pastilla azul, vuelves a tu escritorio y sigues creyendo que reiniciar lo arregla todo. Si tomas la roja…' },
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
      { quien: 'tanque', rotulo: 'CARGANDO MAPA… EL MAPA ES UN ÁRBOL', texto: 'Esto es una ciudad hundida con una sola entrada: /. Todo cuelga de ahí.' },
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
      { quien: 'switch', rotulo: 'PROGRAMA DE CONSTRUCCIÓN. ESPACIO DISPONIBLE: TODO', texto: 'Necesitamos un refugio. Paredes, salas, un sitio donde Mouse no toque nada.' },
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
      { quien: 'apoc', rotulo: 'TRANSFIRIENDO MEMORIA DE LA NAVE… 12 %', texto: 'Los agentes están quemando la nave vieja. Hay que traerse los ficheros ya.' },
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
      { quien: 'trinity', rotulo: 'REGISTRO DE CONEXIONES: 2.000.000 DE LÍNEAS', texto: 'El nombre del intruso está ahí dentro. Hay que leerlo todo.' },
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
  6: {
    inicio: [
      { quien: 'arquitecto', rotulo: 'ACCESO RESTRINGIDO. IDENTIFÍQUESE', texto: 'Yo creé este sistema. Lleva 4.017 días sin reiniciarse. Usted, en cambio, ha necesitado dos cafés para arrancar.' },
      { quien: 'morfeo', texto: 'Está hablando con el Elegido.' },
      { quien: 'arquitecto', texto: 'Estoy hablando con el usuario 1001. Ergo, no es el Elegido. Es el siguiente de la lista.' },
      { quien: 'tanque', texto: '¿Y qué número tiene usted?' },
      { quien: 'arquitecto', texto: 'El cero.' },
      { quien: 'morfeo', texto: 'Toda la vida buscando al número uno… y resulta que manda el cero.' },
      { quien: 'trinity', texto: 'Neo, pídeselo con `sudo`. Es como decir «por favor», pero funciona.' },
    ],
    interrupcion: [
      { quien: 'mouse', texto: 'Escribo la contraseña y no sale nada. Ni asteriscos. ¿Se ha roto?' },
      { quien: 'arquitecto', texto: 'Funciona a la perfección. No muestro cuántas letras tiene para que nadie las cuente.' },
      { quien: 'trinity', texto: 'La tuya son cuatro, Mouse. Todos lo sabemos.' },
    ],
    fin: [
      { quien: 'trinity', texto: 'He leído `/etc/passwd` entero. Hay treinta cuentas del sistema, la nuestra y una de más: `murci`.' },
      { quien: 'tanque', texto: '¿Y la contraseña? El fichero se llama así.' },
      { quien: 'trinity', texto: 'Pone una equis. Las contraseñas están en otro sitio.' },
      { quien: 'arquitecto', texto: 'Evidentemente. ¿Quién guardaría las contraseñas en un fichero llamado «contraseñas»?' },
      { quien: 'mouse', texto: '(borra algo de su escritorio) Nadie. Nadie haría eso.' },
    ],
    pista: 'Existe un usuario que no es de la tripulación. Se hace llamar `murci`.',
  },
  7: {
    inicio: [
      { quien: 'morfeo', rotulo: 'REGISTRO DE HABITANTES. FORMULARIO 1 DE 1.024', texto: 'Cada uno necesitará una identidad en este mundo. Elegid bien vuestro nombre.' },
      { quien: 'cypher', texto: 'Yo quiero ser filete.' },
      { quien: 'trinity', texto: '¿Perdona?' },
      { quien: 'cypher', texto: 'Sé que ese filete no existe. Pero el sistema me dejará llamarme así.' },
      { quien: 'tanque', texto: '`useradd` crea al usuario y se va sin despedirse. `adduser` pregunta, saluda y le prepara la casa.' },
      { quien: 'mouse', texto: '¿Y por qué hay dos órdenes que se llaman casi igual?' },
      { quien: 'arquitecto', texto: 'Para distinguir a quienes leen de quienes creen que han leído.' },
    ],
    interrupcion: [
      { quien: 'switch', texto: 'Alguien me ha metido en el grupo de Apoc y ahora no estoy en ninguno de los míos.' },
      { quien: 'tanque', texto: '`usermod -G` sin la a. No te ha añadido: te ha cambiado la vida entera.' },
      { quien: 'switch', texto: 'La a es de «añadir». Y de «avisar antes».' },
    ],
    fin: [
      { quien: 'trinity', texto: 'Última oportunidad, Cypher. ¿Qué haces cada día a las 9:09?' },
      { quien: 'cypher', texto: 'Ceno. Lejos de mi puesto, con la pantalla encendida. Y luego miro fotos de filetes. En alta definición.' },
      { quien: 'trinity', texto: '…He revisado los registros. Dice la verdad. Tiene una carpeta con dos mil.' },
      { quien: 'morfeo', texto: 'Entonces alguien usa su pantalla mientras él no está.' },
      { quien: 'cypher', texto: '¿Ya no soy el traidor? Se me hace raro.' },
    ],
    pista: 'Cypher es inocente. Otro aprovecha que deja la pantalla encendida.',
  },
  8: {
    inicio: [
      { quien: 'smith', rotulo: 'AVISO: LAS PUERTAS HAN CAMBIADO DE OPINIÓN', texto: 'Señor Anderson. Veo que ha cambiado de sistema operativo. Qué… humano.' },
      { quien: 'trinity', texto: '¿Dónde están tus armas, Smith?' },
      { quien: 'smith', texto: 'He evolucionado. ¿Para qué disparar a alguien, si puedo dejarlo sin permiso de escritura?' },
      { quien: 'tanque', texto: 'Está cerrando puertas con `chmod`. Neo, lee las letras: r, w, x. Leer, escribir, ejecutar.' },
      { quien: 'mouse', texto: '¿Y los guiones?' },
      { quien: 'tanque', texto: 'Eso es la puerta diciendo que no.' },
    ],
    interrupcion: [
      { quien: 'smith', texto: 'Rellene este impreso para recuperar el permiso de lectura.' },
      { quien: 'mouse', texto: 'No puedo. No tengo permiso para leerlo.' },
      { quien: 'smith', texto: '(sonríe) Es mi impreso favorito.' },
    ],
    fin: [
      { quien: 'trinity', texto: 'Hemos recuperado los pasillos. Pero hay un fichero de `murci` que no se abre.' },
      { quien: 'tanque', texto: '¿Qué permisos tiene?' },
      { quien: 'trinity', texto: 'Diez guiones seguidos. Ni su dueño puede leerlo.' },
      { quien: 'morfeo', texto: 'Quien cierra una puerta así no quiere esconder algo. Quiere que alguien llame.' },
      { quien: 'tanque', texto: 'Hoy no le corto, capitán. Esa era buena.' },
    ],
    pista: 'Murci tiene un fichero cerrado para todos, incluso para sí mismo.',
  },
  9: {
    inicio: [
      { quien: 'cerrajero', rotulo: 'PASILLO 7. PUERTAS: 512', texto: 'Tres cifras. Una para ti. Una para tu grupo. Una para todos los demás.' },
      { quien: 'mouse', texto: 'Fácil: 777 en todas y nos vamos a cenar.' },
      { quien: 'cerrajero', texto: '«Todos los demás» incluye a Smith. Y Smith son muchos.' },
      { quien: 'mouse', texto: 'Pues 000.' },
      { quien: 'cerrajero', texto: 'Seguridad perfecta. Tampoco entras tú.' },
      { quien: 'morfeo', texto: 'Neo, tarde o temprano descubrirás que no es lo mismo conocer el camino que tener permiso para recorrerlo.' },
      { quien: 'cerrajero', texto: 'Eso es la x. Él lo dice más bonito.' },
    ],
    interrupcion: [
      { quien: 'mouse', texto: 'Cuatro, dos y uno. ¿Por qué no uno, dos y tres, como la gente normal?' },
      { quien: 'cerrajero', texto: 'Porque así cada suma sale de una sola manera. Un 5 solo puede ser 4 y 1.' },
      { quien: 'tanque', texto: 'Hay diez clases de personas,' },
      { quien: 'mouse', texto: 'las que entienden el binario y las que no.' },
    ],
    fin: [
      { quien: 'cerrajero', texto: 'Abierto.' },
      { quien: 'trinity', texto: 'Es una lista. «Cosas que echo de menos»: `pause`, `cls`, la barra que se inclina hacia el otro lado y «que alguien pulse una tecla».' },
      { quien: 'mouse', texto: '¿Eso es un villano? Me están dando ganas de abrazarlo.' },
      { quien: 'cerrajero', texto: 'Siempre hay otra llave. Esta puerta la han cerrado por dentro.' },
    ],
    pista: 'La lista de cosas que `murci` echa de menos. La primera es `pause`.',
  },
  10: {
    inicio: [
      { quien: 'apoc', rotulo: 'PROCESOS ACTIVOS: 212. PROCESOS ESPERADOS: 211', texto: 'Sobra uno. Hay algo vivo ahí dentro.' },
      { quien: 'mouse', texto: 'Aquí pone que hay demonios. ¡Demonios!' },
      { quien: 'tanque', texto: 'Daemons. Procesos que trabajan en segundo plano sin que nadie los vea ni les dé las gracias.' },
      { quien: 'switch', texto: 'Como los informáticos del instituto.' },
      { quien: 'tanque', texto: 'Búscalo por su número, Neo. Y si hay que cerrarlo, `kill` se lo pide con educación.' },
      { quien: 'apoc', texto: '¿Y si no hace caso?' },
      { quien: 'tanque', texto: '`kill -9`. Eso ya no es una petición.' },
    ],
    interrupcion: [
      { quien: 'apoc', texto: 'Lo hemos cerrado y ha vuelto. Con otro número.' },
      { quien: 'switch', texto: 'Diez créditos a que sale una tercera vez.' },
      { quien: 'apoc', texto: 'No apuesto contra un bucle.' },
    ],
    fin: [
      { quien: 'trinity', texto: 'Esta vez ha dejado un mensaje antes de cerrarse.' },
      { quien: 'tanque', texto: '¿Una amenaza?' },
      { quien: 'trinity', texto: '«Presione una tecla para continuar…».' },
      { quien: 'morfeo', texto: 'He oído profecías menos inquietantes.' },
      { quien: 'tanque', texto: 'Capitán, eso no es una profecía. Es una orden de la consola vieja.' },
    ],
    pista: 'Al cerrarse, el proceso dice «Presione una tecla para continuar…».',
  },
  11: {
    inicio: [
      { quien: 'mouse', rotulo: 'DISCO AL 97 %. LUCES AL 40 %. MORAL: SIN DATOS', texto: 'Tengo la solución. La ha dado la informática desde el principio de los tiempos: apagar y volver a encender.' },
      { quien: 'arquitecto', texto: '4.017 días. Cuatro mil diecisiete. Aléjese del teclado.' },
      { quien: 'tanque', texto: 'Primero `df`, para ver cuánto queda. Luego `du`, para ver quién se lo ha comido.' },
      { quien: 'cypher', texto: 'Mis filetes ocupan poquísimo.' },
      { quien: 'trinity', texto: 'Nadie ha dicho nada de tus filetes.' },
      { quien: 'cypher', texto: 'Por si acaso.' },
    ],
    interrupcion: [
      { quien: 'mouse', texto: 'He hecho `apt-get update` y no ha cambiado nada.' },
      { quien: 'tanque', texto: 'Porque solo has actualizado la lista de lo que hay. Es como leer la carta y quejarte de que sigues con hambre.' },
      { quien: 'cypher', texto: 'No hables de cartas. Por favor.' },
    ],
    fin: [
      { quien: 'trinity', texto: 'Aquí está el espacio que faltaba. Cuarenta copias del mismo fichero, cada una dentro de la anterior.' },
      { quien: 'tanque', texto: '¿Un virus?' },
      { quien: 'trinity', texto: 'No. Una copia de seguridad de una copia de seguridad. Alguien tiene pánico a que lo borren.' },
      { quien: 'morfeo', texto: 'El miedo a desaparecer. No hay nada más humano.' },
      { quien: 'arquitecto', texto: 'Y nada que ocupe más disco.' },
    ],
    pista: 'Cuarenta copias de un mismo fichero. `murci` no ataca: tiene miedo.',
  },
  12: {
    inicio: [
      { quien: 'tanque', rotulo: 'RASTREANDO ORIGEN DE LA SEÑAL…', texto: 'Vamos a seguir el cable hasta el final. Con `ping` preguntas si hay alguien. Si lo hay, contesta.' },
      { quien: 'mouse', texto: '¿Y si no contesta?' },
      { quien: 'tanque', texto: 'O no está, o te ha visto y ha decidido no contestar.' },
      { quien: 'mouse', texto: 'Como mi grupo de clase.' },
      { quien: 'trinity', texto: '`traceroute` enseña cada salto del camino. Salto a salto, Neo. El primero no se le da bien a nadie.' },
    ],
    interrupcion: [
      { quien: 'mouse', texto: 'Llevo diez minutos con `ping` y no termina nunca.' },
      { quien: 'tanque', texto: 'En la consola vieja paraba a los cuatro. Aquí sigue hasta que tú lo decides. Ctrl+C.' },
      { quien: 'morfeo', texto: 'El problema, Neo, siempre es la elección.' },
    ],
    fin: [
      { quien: 'tanque', texto: 'Último salto. La dirección es… no puede ser. `127.0.0.1`.' },
      { quien: 'mouse', texto: '¿Y eso dónde está?' },
      { quien: 'tanque', texto: 'Aquí. Es esta misma máquina. La llamada viene de dentro.' },
      { quien: 'trinity', texto: 'Hay una estación de metro que no sale en el mapa. El cartel dice «Mobil».' },
      { quien: 'morfeo', texto: 'Cambia las letras de sitio. Limbo.' },
      { quien: 'trinity', texto: 'Y hay alguien en el andén.' },
    ],
    pista: 'El intruso nunca vino de fuera. Vive dentro del Nodo Cero, en una estación perdida.',
  },
  13: {
    inicio: [
      { quien: 'trinity', rotulo: 'ESTACIÓN MOBIL. PRÓXIMO TREN: NUNCA', texto: 'Es una niña. Está sentada en el andén y no contesta a las órdenes.' },
      { quien: 'tanque', texto: 'No es una niña, es un programa. Quizá solo entienda a otros programas.' },
      { quien: 'morfeo', texto: 'Entonces, Neo, tendrás que escribir uno.' },
      { quien: 'mouse', texto: '¿Con qué se escribe un programa?' },
      { quien: 'tanque', texto: 'Con `nano`. Las instrucciones están abajo, en la propia pantalla. Nadie las lee, pero están.' },
      { quien: 'trinity', texto: 'Empieza por `#!/bin/bash`. Es la forma educada de decir en qué idioma vas a hablar.' },
    ],
    interrupcion: [
      { quien: 'mouse', texto: 'He escrito el script perfecto y dice «Permiso denegado». ¡Si es mío!' },
      { quien: 'tanque', texto: 'Le falta la x. Escribirlo no te da derecho a ejecutarlo.' },
      { quien: 'arquitecto', texto: 'Una de mis mejores normas.' },
    ],
    fin: [
      { quien: 'sati', rotulo: 'CONEXIÓN ESTABLECIDA. ORIGEN: ESTA MÁQUINA', texto: 'Hola, mundo.' },
      { quien: 'trinity', texto: '¿Quién te envía?' },
      { quien: 'sati', texto: 'Nadie. Soy un `.bat` en Linux. Aquí solo soy un fichero de texto con problemas de autoestima.' },
      { quien: 'tanque', texto: 'Neo… este código es tuyo. Lo sé por los comentarios: no hay ninguno.' },
      { quien: 'sati', texto: 'Dos líneas y un `pause`. «Vuelvo en un rato», dijiste. Presione una tecla para continuar.' },
      { quien: 'mouse', texto: '(pulsa una tecla) ¿Así?' },
      { quien: 'sati', texto: '…Cuarenta y tres ciclos esperando, y era eso.' },
    ],
    pista: 'Murci es Sati, el primer script de Neo. De `.bat`, murciélago. De murciélago, `murci`.',
  },
  14: {
    inicio: [
      { quien: 'sati', rotulo: 'TRADUCTOR ACTIVADO: DE PORCENTAJES A DÓLARES', texto: 'Yo a las cosas las llamo `%nombre%`. ¿Aquí cómo se dice?' },
      { quien: 'tanque', texto: '`$nombre`. El dólar significa «dame lo que hay dentro».' },
      { quien: 'cypher', texto: 'El dólar siempre ha significado eso.' },
      { quien: 'tanque', texto: 'Y al guardar, sin espacios alrededor del igual. Bash es muy suyo con el espacio personal.' },
      { quien: 'sati', texto: '¿Y si le pregunto por algo que no tiene nombre?' },
      { quien: 'tanque', texto: 'Te contesta con un silencio. Una línea vacía.' },
    ],
    interrupcion: [
      { quien: 'sati', texto: '`$1` es lo primero que me dicen y `$2` lo segundo. ¿Y `$0`?' },
      { quien: 'tanque', texto: 'Tu propio nombre.' },
      { quien: 'sati', texto: 'Tenía un nombre y nadie me lo había dicho.' },
    ],
    fin: [
      { quien: 'cypher', texto: 'Una cosa, niña. ¿Por qué usabas mi pantalla?' },
      { quien: 'sati', texto: 'Era la única que estaba siempre encendida. No me gusta la oscuridad.' },
      { quien: 'cypher', texto: '…Se me ha metido algo en el ojo. Será el humo del filete.' },
      { quien: 'trinity', texto: 'Aquí no hay ningún filete.' },
      { quien: 'cypher', texto: 'Ya lo sé. Pero me hace feliz.' },
    ],
    pista: 'Sati usaba el puesto de Cypher porque le daba miedo la oscuridad.',
  },
  15: {
    inicio: [
      { quien: 'sati', rotulo: 'ERROR EN LA LÍNEA 1. Y EN LA 2. Y EN LAS DEMÁS', texto: 'No me encuentro bien. Me sale que siete entre dos son tres.' },
      { quien: 'tanque', texto: 'Eso está bien, tranquila. Bash solo cuenta con números enteros.' },
      { quien: 'mouse', texto: '¿Y el medio que falta?' },
      { quien: 'arquitecto', texto: 'No existe. Como su cuchara.' },
      { quien: 'tanque', texto: 'Lo que me preocupa es lo demás. Neo, recórrela con `bash -x`: enseña cada paso antes de darlo.' },
      { quien: 'sati', texto: '¿Eso duele?' },
      { quien: 'tanque', texto: 'Solo al que la programó.' },
    ],
    interrupcion: [
      { quien: 'sati', texto: 'He multiplicado con un asterisco y me han salido nombres de ficheros.' },
      { quien: 'tanque', texto: 'El asterisco es muy sociable: si no lo sujetas con una barra, sale a saludar a todo el directorio.' },
      { quien: 'mouse', texto: 'Me cae bien.' },
    ],
    fin: [
      { quien: 'tanque', texto: 'Encontrado. Hay una línea que no es de Neo.' },
      { quien: 'trinity', texto: '¿Cómo lo sabes?' },
      { quien: 'tanque', texto: 'Está comentada, bien sangrada y no tiene faltas. Da escalofríos.' },
      { quien: 'smith', texto: 'Gracias. Me gusta cuidar los detalles.' },
      { quien: 'trinity', texto: 'La usó de puerta. Por eso entró detrás de nosotros.' },
      { quien: 'sati', texto: 'Entonces… sí que era culpa mía.' },
    ],
    pista: 'Smith añadió una línea dentro de Sati y la usó para entrar.',
  },
  16: {
    inicio: [
      { quien: 'arquitecto', rotulo: 'DOS PUERTAS. NINGÚN MANUAL', texto: 'La anomalía debe ser eliminada. Si no la borran ustedes, lo haré yo. Es una condición muy sencilla.' },
      { quien: 'smith', texto: 'O puede venir conmigo, niña. Yo sí tengo un propósito para ti. Varios miles.' },
      { quien: 'sati', texto: 'Yo nunca he elegido nada. Solo sé hacer `goto`.' },
      { quien: 'tanque', texto: 'Aquí no hay `goto`. Hay `if`. Primero miras cómo están las cosas y después decides.' },
      { quien: 'mouse', texto: 'Eso es revolucionario. Yo lo hago al revés.' },
      { quien: 'trinity', texto: 'Neo, cuida los espacios dentro de los corchetes. Hay guerras que se han perdido por menos.' },
    ],
    interrupcion: [
      { quien: 'mouse', texto: 'Un momento. ¿Aquí el cero significa que ha ido bien?' },
      { quien: 'tanque', texto: 'Cero errores.' },
      { quien: 'arquitecto', texto: 'El cero siempre ha sido el mejor resultado posible. Lo digo con total objetividad.' },
    ],
    fin: [
      { quien: 'smith', texto: 'Decide ya. `If` vienes conmigo, `then` existirás para siempre.' },
      { quien: 'sati', texto: '¿Y el `else`?' },
      { quien: 'smith', texto: 'No hay `else`.' },
      { quien: 'sati', texto: 'Siempre puede haberlo. Me lo ha enseñado Neo. Me quedo.' },
      { quien: 'smith', texto: 'Qué decepción. Entonces vendré yo. Vendremos todos.' },
    ],
    pista: 'Sati ha elegido quedarse. Smith va a volver, y no vendrá solo.',
  },
  17: {
    inicio: [
      { quien: 'smith', rotulo: 'AGENTES DETECTADOS: 1. 2. 4. 8. 16. 32…', texto: 'Yo.' },
      { quien: 'smith', texto: 'Yo.' },
      { quien: 'smith', texto: 'Y yo también.' },
      { quien: 'mouse', texto: '¿Alguien más ve a Smith repetido o es cosa de la cena?' },
      { quien: 'tanque', texto: 'Nadie puede teclear mil veces la misma orden, Neo. Escríbela una vez y que la repita el bucle.' },
      { quien: 'morfeo', texto: 'Hacer lo mismo una y otra vez esperando un resultado diferente…' },
      { quien: 'tanque', texto: 'Se llama `while`, capitán. Y necesita una condición para parar.' },
    ],
    interrupcion: [
      { quien: 'mouse', texto: 'Mi bucle lleva un rato sin terminar.' },
      { quien: 'tanque', texto: '¿Qué condición le has puesto?' },
      { quien: 'mouse', texto: 'Que siga mientras uno sea igual a uno.' },
      { quien: 'tanque', texto: 'Avísanos si las matemáticas cambian. Mientras tanto, Ctrl+C.' },
    ],
    fin: [
      { quien: 'sati', texto: 'Yo aguanto la puerta. Repetir es lo que mejor se me da.' },
      { quien: 'tanque', texto: '¿Hasta cuándo?' },
      { quien: 'sati', texto: 'Mientras Neo siga ahí. Es mi condición.' },
      { quien: 'smith', texto: 'No podrá sostenerla eternamente, señor Anderson.' },
      { quien: 'trinity', texto: 'Eternamente, no. Pero le queda una misión para no necesitarlo.' },
    ],
    pista: 'Sati sostiene la puerta en un bucle. Seguirá mientras Neo no se vaya.',
  },
  18: {
    inicio: [
      { quien: 'morfeo', rotulo: 'ÚLTIMA NOCHE EN EL NODO CERO', texto: 'Todo lo que has aprendido te ha traído hasta aquí. No voy a decirte que esto será fácil…' },
      { quien: 'tanque', texto: '…' },
      { quien: 'morfeo', texto: '¿No me vas a cortar?' },
      { quien: 'tanque', texto: 'Hoy no, capitán.' },
      { quien: 'morfeo', texto: 'Pues ahora no sé cómo seguía.' },
      { quien: 'trinity', texto: 'Neo, escribe la consola con la que se gobernará este sitio. Un menú, una función para cada cosa. Y una de ellas va a ser suya.' },
      { quien: 'sati', texto: '¿Mía?' },
    ],
    interrupcion: [
      { quien: 'mouse', texto: 'He definido la función y no pasa nada.' },
      { quien: 'tanque', texto: 'Porque solo le has explicado qué hacer. Ahora tienes que llamarla por su nombre.' },
      { quien: 'sati', texto: 'A mí también me pasaba.' },
    ],
    fin: [
      { quien: 'arquitecto', texto: 'He revisado el código. Es correcto. Me ha costado encontrarle defectos, ergo he tardado más de lo habitual.' },
      { quien: 'tanque', texto: '¿Eso es un sí?' },
      { quien: 'arquitecto', texto: '`chmod +x primero.sh`. Que conste que lo hago por la estabilidad del sistema.' },
      { quien: 'sati', texto: 'Tengo una x. ¡Tengo una x!' },
      { quien: 'smith', texto: 'SEÑAL PERDIDA' },
      { quien: 'sati', texto: 'Neo… ¿Vuelves en un rato?' },
    ],
    pista: 'Caso cerrado. `primero.bat` ya no existe. `primero.sh` tiene permiso para ejecutarse y un propósito.',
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

/** La Prueba final: la auditoría de Smith. */
export const ESCENA_PRUEBA: { inicio: Linea[]; fin: Linea[]; nivelMaximo: Linea[] } = {
  inicio: [
    { quien: 'smith', rotulo: 'LLAMADA ENTRANTE. ORIGEN: MATRIX', texto: 'Señor Anderson. Queda convocado a una auditoría. Veinticinco preguntas, cinco niveles y ninguna silla cómoda.' },
    { quien: 'tanque', texto: 'Neo, ahí dentro se corta la línea. No podré darte pistas.' },
    { quien: 'mouse', texto: '¿Ni una?' },
    { quien: 'trinity', texto: 'No las necesita.' },
    { quien: 'morfeo', texto: 'Yo solo podía enseñarte la puerta. Los permisos ya los tienes.' },
  ],
  fin: [
    { quien: 'tanque', texto: 'Línea recuperada. Estás de vuelta.' },
    { quien: 'sati', texto: 'Has tardado un rato. Pero has vuelto.' },
  ],
  nivelMaximo: [
    { quien: 'smith', texto: 'Imposible. ¿Por qué, señor Anderson? ¿Por qué insiste?' },
    { quien: 'trinity', texto: 'Porque sabe leer los mensajes de error.' },
    { quien: 'arquitecto', texto: 'Usuario 1001. He decidido aprenderme su nombre. No se acostumbre.' },
  ],
};
