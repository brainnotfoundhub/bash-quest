import { conGente, texto } from './sistema';
import { type MissionDef, r } from './types';

const M = '/home/neo/Maquinas';
const GENTE = { cypher: { uid: 1002 }, apoc: { uid: 1003 }, smith: { uid: 1004 } };

/** Los procesos que hay de más en la sala de máquinas: pid, padre, usuario, terminal, % de CPU, carácter y orden. */
const PROCESOS = [
  '3010 1 neo pts/1 0 - /usr/bin/espejo --girar',
  '3011 1 neo pts/1 2 terco /usr/bin/turbina --sin-freno',
  '3020 1 cypher pts/2 1 - /usr/bin/parrilla --termino-medio',
  '3021 1 cypher pts/2 0 - /usr/bin/violines',
  '3030 1 apoc ? 0 - /usr/sbin/contador -d',
];

// Misión 10 · Cazador de procesos
export const m10: MissionDef = {
  id: 'm10',
  numero: 10,
  titulo: 'Cazador de procesos',
  introduccion: 'En el Nodo Cero hay un proceso de más. Aprende a ver todo lo que se está ejecutando, a buscar algo por su número y a cerrarlo por las buenas o por las malas.',
  comandosNuevos: ['ps', 'ps -e', 'ps -F', 'ps -u', 'top', 'kill', 'kill -9', '&', 'sleep'],
  cwdInicial: M,
  baseFs: conGente({ Maquinas: { 'turno.txt': texto('Turno de noche: Apoc.', 'Si algo pita, no lo toques. Si deja de pitar, corre.') } }, GENTE, {}, { run: { extra: texto(...PROCESOS) } }),
  tutorial: [
    {
      id: 'm10-t0',
      titulo: 'Procesos',
      informativo: true,
      texto:
        'Un **proceso** es un programa que se está ejecutando. Ahora mismo hay decenas, aunque no los veas.\n\nCada uno tiene un número único, el **PID**, y un padre: el proceso que lo puso en marcha.\n\nEn Windows usas el Administrador de tareas. Aquí se hace todo con tres órdenes.',
    },
    {
      id: 'm10-t1',
      titulo: 'ps',
      texto: 'Escribe `ps` para ver los procesos de **tu** terminal.',
      explicacion:
        'Solo hay dos: `bash`, que es quien te atiende, y el propio `ps`, que se ha visto a sí mismo.\n- **PID**: su número.\n- **TTY**: la terminal en la que está.\n- **TIME**: cuánto procesador ha gastado.\n- **CMD**: el nombre del programa.',
      comandoSugerido: 'ps',
      validador: { t: 'ran', patron: r`^ps$`, salida: r`bash$` },
    },
    {
      id: 'm10-t2',
      titulo: 'ps -e: todos',
      texto: 'Con `-e` salen **todos** los procesos del equipo. Escribe `ps -e`.',
      explicacion:
        'Los que llevan una `?` en TTY no tienen terminal: trabajan en segundo plano, sin que nadie los vea. Se llaman **demonios** (*daemons*), y muchos acaban en `d`: `sshd`, `systemd-logind`…\n\nEl número 1 es el primero que arrancó. Todos los demás descienden de él.',
      comandoSugerido: 'ps -e',
      validador: { t: 'ran', patron: r`^ps\s+-\w*e\w*(\s*\|.*)?$`, salida: r`turbina` },
    },
    {
      id: 'm10-t3',
      titulo: 'ps -eF: con todo',
      texto: 'Añade la `F` mayúscula para ver toda la información, y quédate solo con una línea: `ps -eF | grep turbina`.',
      explicacion:
        'Ahora se ve de quién es (**UID**), su PID, el de su padre (**PPID**) y la orden **completa**, con opciones.\n\nEn un Linux real, a veces sale una línea de más: es el propio `grep turbina`, que mientras busca también es un proceso.',
      comandoSugerido: 'ps -eF | grep turbina',
      validador: { t: 'ran', patron: r`^ps\s+(-eF|-Fe|-e\s+-F|-F\s+-e)\s*\|\s*grep\s+(-i\s+)?\S*turbina`, salida: r`3011 .*sin-freno` },
    },
    {
      id: 'm10-t4',
      titulo: 'ps -u: de quién',
      texto: 'Para ver los de una persona, `-u` y su nombre. Mira a qué se dedica Cypher: `ps -u cypher`.',
      explicacion: 'Una parrilla y unos violines. Sin comentarios.\n\nHay más opciones: `-a` enseña los de otras terminales, `-x` añade los que no tienen terminal y `-l` da una lista con más detalle.',
      comandoSugerido: 'ps -u cypher',
      validador: { t: 'ran', patron: r`^ps\s+-u\s*cypher$`, salida: 'parrilla' },
    },
    {
      id: 'm10-t5',
      titulo: 'top',
      texto: '`ps` es una foto. `top` es la película: se actualiza sola y pone arriba los que más trabajan. Escribe `top`, míralo un momento y sal con la tecla **q**.',
      explicacion:
        'La columna **%CPU** dice cuánto procesador se lleva cada uno. Si el equipo va lento, el culpable suele estar en la primera línea.\n\nAcuérdate de la **q**: también sirve para salir de otras pantallas.',
      comandoSugerido: 'top',
      solucion: { comandos: ['top'], respuestas: ['q'] },
      validador: { t: 'ran', patron: r`^top$`, salida: '%CPU' },
    },
    {
      id: 'm10-t6',
      titulo: 'kill',
      texto: '`kill` cierra un proceso por su **número**. El espejo lleva horas girando para nada, y es tuyo: `kill 3010`. Compruébalo con `ps -u neo`.',
      explicacion:
        'A pesar del nombre, `kill` es educado: le **pide** que termine, y el programa puede guardar sus cosas antes de irse.\n\nVa por número y no por nombre, así que mira dos veces el PID.',
      comandoSugerido: 'kill 3010',
      solucion: { comandos: ['kill 3010', 'ps -u neo'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Espejo cerrado', t: 'fs', asserts: [{ proceso: 'espejo', vivo: false }] },
          { nombre: 'Comprobado', t: 'ran', patron: r`^ps\s+-`, salida: 'turbina' },
        ],
      },
    },
    {
      id: 'm10-t7',
      titulo: 'kill -9',
      texto: 'Haz lo mismo con la turbina: `kill 3011` y `ps -u neo`. Ahí sigue. Ahora, por las malas: `kill -9 3011`.',
      explicacion:
        'Con `-9` ya no se le pide nada al programa: lo quita **el sistema**. No puede negarse, pero tampoco guardar lo que tuviera a medias. Por eso es el **segundo** intento, nunca el primero.',
      comandoSugerido: 'kill -9 3011',
      solucion: { comandos: ['kill 3011', 'ps -u neo', 'kill -9 3011'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Por las buenas', t: 'ran', patron: r`^kill\s+(-15\s+)?3011$` },
          { nombre: 'Sigue ahí', t: 'ran', patron: r`^ps\s+-`, salida: 'turbina' },
          { nombre: 'Por las malas', t: 'fs', asserts: [{ proceso: 'turbina', vivo: false }] },
        ],
      },
    },
    {
      id: 'm10-t8',
      titulo: 'En segundo plano: &',
      texto: '`sleep 300` no hace nada durante 300 segundos, y mientras tanto no podrías escribir. Pon un `&` al final para que trabaje **por detrás**: `sleep 300 &`. Después, `ps`.',
      explicacion:
        'Te ha contestado con su PID y te ha devuelto el prompt enseguida. En la lista se ve a `sleep`, durmiendo a su ritmo, mientras tú sigues con lo tuyo.',
      comandoSugerido: 'sleep 300 &',
      solucion: { comandos: ['sleep 300 &', 'ps'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Durmiendo por detrás', t: 'fs', asserts: [{ proceso: r`^sleep`, vivo: true }] },
          { nombre: 'Visto en la lista', t: 'ran', patron: r`^ps(\s|$)`, salida: 'sleep' },
        ],
      },
    },
    {
      id: 'm10-t9',
      titulo: 'Los de otros',
      texto: 'Los violines (3021) son de Cypher. Intenta cerrarlos con `kill 3021` y, cuando no te deje, con `sudo kill 3021`.',
      explicacion: 'Cada uno cierra **sus** procesos. Los de otra persona o los del sistema, solo root. Es la misma idea que con los ficheros. Listo para los retos.',
      comandoSugerido: 'sudo kill 3021',
      solucion: { comandos: ['kill 3021', 'sudo kill 3021'] },
      validador: {
        t: 'seq',
        items: [
          { nombre: 'Sin permiso', t: 'ran', patron: r`^kill\s.*3021$`, salida: 'Operación no permitida' },
          { nombre: 'Violines callados', t: 'fs', asserts: [{ proceso: 'violines', vivo: false }] },
        ],
      },
    },
  ],
  retos: [
    {
      id: 'm10-r1',
      titulo: 'Vigilar a Cypher',
      enunciado: 'Guarda en `cypher.txt` la lista de procesos de Cypher. Solo los suyos.',
      validador: { t: 'fs', asserts: [{ contenido: `${M}/cypher.txt`, regex: r`^ *(UID +)?PID[^\n]*\n[^\n]*parrilla[^\n]*\n[^\n]*violines[^\n]*\n$` }] },
      pista1: 'Hay una opción de `ps` para ver los procesos de un usuario. Y guardar la salida en un fichero ya sabes hacerlo.',
      pista2: 'Escribe `ps -u cypher > cypher.txt`.',
      solucion: { comandos: ['ps -u cypher > cypher.txt'] },
    },
    {
      id: 'm10-r2',
      titulo: 'Quién tiene fiebre',
      enunciado: 'Una de tus máquinas se ha vuelto loca y se come el procesador. Averigua cuál es y ciérrala. Las demás, ni tocarlas.',
      setup: { run: { extra: texto(...PROCESOS, '3042 1 neo pts/1 93 - /usr/bin/ventilador --al-reves', '3043 1 neo pts/1 0 - /usr/bin/bomba') } },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Culpable cerrado', t: 'fs', asserts: [{ proceso: 'ventilador', vivo: false }] },
          { nombre: 'Las demás, en marcha', t: 'fs', asserts: [{ proceso: 'ventilador', vivo: false }, { proceso: 'bomba', vivo: true }, { proceso: 'turbina', vivo: true }, { proceso: 'espejo', vivo: true }] },
        ],
      },
      pista1: 'La película pone arriba al que más procesador gasta. Apunta su PID, sal con q y ciérralo.',
      pista2: 'Escribe `top`, pulsa q y después `kill 3042`.',
      solucion: { comandos: ['top', 'kill 3042'], respuestas: ['q'] },
    },
    {
      id: 'm10-r3',
      titulo: 'Turno de siesta',
      enunciado: 'Pon a dormir **dos** procesos `sleep` en segundo plano: uno de 400 segundos y otro de 600. Después, guarda en `siesta.txt` la lista de procesos de tu terminal, con los dos dentro.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Los dos durmiendo', t: 'fs', asserts: [{ proceso: r`^sleep 400`, vivo: true }, { proceso: r`^sleep 600`, vivo: true }] },
          { nombre: 'Lista guardada', t: 'fs', asserts: [{ contenido: `${M}/siesta.txt`, regex: r`sleep[^\n]*\n(.*\n)*[^\n]*sleep` }] },
        ],
      },
      pista1: 'El `&` va al final de cada orden. Si se te olvida, la terminal se queda esperando: Ctrl+C.',
      pista2: 'Escribe `sleep 400 &`, `sleep 600 &` y `ps > siesta.txt`.',
      solucion: { comandos: ['sleep 400 &', 'sleep 600 &', 'ps > siesta.txt'] },
    },
    {
      id: 'm10-r4',
      titulo: 'Corte de suministro',
      enunciado: 'Cierra **todos** los procesos de Cypher. El contador de Apoc tiene que seguir en marcha.',
      validador: {
        t: 'all',
        items: [
          { nombre: 'Cypher, sin procesos', t: 'fs', asserts: [{ proceso: 'parrilla', vivo: false }, { proceso: 'violines', vivo: false }] },
          { nombre: 'Contador en marcha', t: 'fs', asserts: [{ proceso: 'contador', vivo: true }, { proceso: 'parrilla', vivo: false }] },
        ],
      },
      pista1: 'No son tuyos: necesitas a root. `kill` admite varios números en la misma orden.',
      pista2: 'Escribe `ps -u cypher` y `sudo kill 3020 3021`.',
      solucion: { comandos: ['ps -u cypher', 'sudo kill 3020 3021'] },
    },
    {
      id: 'm10-r5',
      titulo: 'El demonio sordo',
      enunciado: 'El contador de Apoc se ha atascado y no atiende a razones. Encuentra su PID, ciérralo y guarda en `padre.txt` el PID de **su padre**, solo el número.',
      setup: { run: { extra: texto(...PROCESOS.slice(0, 4), '3030 731 apoc ? 0 terco /usr/sbin/contador -d') } },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Contador cerrado', t: 'fs', asserts: [{ proceso: 'contador', vivo: false }] },
          { nombre: 'Padre apuntado', t: 'fs', asserts: [{ contenido: `${M}/padre.txt`, regex: r`^\s*731\s*$` }] },
        ],
      },
      pista1: 'La lista completa con todo enseña el PID y, a su lado, el PPID. Es de otro usuario y además no hace caso a la primera.',
      pista2: 'Escribe `ps -eF | grep contador`, `echo 731 > padre.txt` y `sudo kill -9 3030`.',
      solucion: { comandos: ['ps -eF | grep contador', 'echo 731 > padre.txt', 'sudo kill 3030', 'sudo kill -9 3030'] },
    },
    {
      id: 'm10-r6',
      titulo: 'Jefe: el que vuelve',
      jefe: true,
      explorar: true,
      enunciado:
        'Aquí está el proceso que sobraba: `pausa`, de `murci`. Si lo cierras, **vuelve** con otro número. Alguien lo está lanzando.\n1. Guarda en `foto.txt` la lista de **todos** los procesos, con toda la información, antes de tocar nada.\n2. Averigua quién es el **padre** de `pausa` y ciérralo.\n3. Cierra `pausa` para siempre.\n4. Deja en marcha todo lo de Cypher y lo de Apoc.',
      setup: { run: { extra: texto(...PROCESOS, '3050 1 murci ? 0 terco /usr/bin/insomnio', '3057 3050 murci ? 1 renace /usr/bin/pausa --esperar-una-tecla') } },
      validador: {
        t: 'all',
        items: [
          { nombre: 'Foto de antes', t: 'fs', asserts: [{ contenido: `${M}/foto.txt`, regex: r`UID +PID +PPID[\s\S]*insomnio[\s\S]*esperar-una-tecla` }] },
          { nombre: 'Padre cerrado', t: 'fs', asserts: [{ proceso: 'insomnio', vivo: false }] },
          { nombre: 'pausa, cerrado del todo', t: 'fs', asserts: [{ proceso: 'pausa', vivo: false }] },
          { nombre: 'Los demás, en marcha', t: 'fs', asserts: [{ proceso: 'pausa', vivo: false }, { proceso: 'parrilla', vivo: true }, { proceso: 'violines', vivo: true }, { proceso: 'contador', vivo: true }] },
        ],
      },
      pista1:
        'En la foto, la columna PPID de `pausa` te lleva a su padre. Ese es el que hay que cerrar **primero**, y es de los tercos. Después, busca otra vez a `pausa`: puede haber cambiado de número.',
      pista2: 'Escribe `ps -eF > foto.txt`, `grep pausa foto.txt`, `sudo kill -9 3050`, `ps -e | grep pausa` y `sudo kill` con el número que salga.',
      solucion: { comandos: ['ps -eF > foto.txt', 'grep pausa foto.txt', 'sudo kill -9 3050', 'ps -e | grep pausa', 'sudo kill 3057'] },
    },
  ],
};
