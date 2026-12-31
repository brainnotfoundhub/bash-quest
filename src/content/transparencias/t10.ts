import { type Transparencias, consola, nota, piezas, pregunta, tarjetas } from './tipos';

export const t10: Transparencias = {
  mision: 10,
  objetivo: 'Hoy aprendéis a ver todo lo que se ejecuta en un equipo y a cerrar lo que sobre.',
  notasPortada: 'Pregunta para empezar: ¿qué hacéis cuando un programa se queda colgado? ¿Y si no hay ratón?',
  diapos: [
    {
      titulo: 'Un programa en marcha: un proceso',
      cuerpo: [
        consola('neo@nave:~/Maquinas$ ps', '    PID TTY          TIME CMD', '…bash', '…ps'),
        tarjetas(['PID', 'Su número', 'Nunca hay dos iguales'], ['TTY', 'Su terminal', '? si no tiene'], ['TIME', 'Procesador gastado'], ['CMD', 'El programa']),
      ],
      notas: '`ps` se ve a sí mismo: en el momento de mirar, él también se está ejecutando.',
    },
    {
      titulo: 'Ver más',
      cuerpo: [
        tarjetas(['ps -e', 'Todos'], ['ps -eF', 'Todos, con dueño, padre y orden completa'], ['ps -u cypher', 'Los de Cypher'], ['ps -a  -x  -l', 'Otras terminales, demonios, detalle']),
        consola('neo@nave:~/Maquinas$ ps -eF | grep turbina', 'neo         3011       1 …turbina --sin-freno'),
      ],
      notas: 'La segunda columna de números es el **PPID**, el padre. Todo proceso tiene uno, y tirando del hilo se llega siempre al 1.\n\nLos *daemons* no son demonios: es el nombre de los espíritus ayudantes de la mitología griega.',
    },
    {
      titulo: 'top: en directo',
      cuerpo: [
        tarjetas(['%CPU', 'Cuánto procesador usa', 'Los que más, arriba'], ['%MEM', 'Cuánta memoria'], ['q', 'Para salir']),
        nota('`ps` es una foto. `top` es la película.'),
      ],
      notas: 'Es el Administrador de tareas de Windows, sin ventanas. Ábrelo en el juego y enseña la primera línea.',
    },
    {
      titulo: 'kill: por las buenas y por las malas',
      cuerpo: [
        piezas(['kill', 'orden', 'Terminar'], ['-9', 'opcion', 'A la fuerza', 'solo si hace falta'], ['3011', 'texto', 'PID', 'no el nombre']),
        consola('neo@nave:~/Maquinas$ kill 3010', 'neo@nave:~/Maquinas$ kill 3021', 'bash: kill: (3021) - Operación no permitida', 'neo@nave:~/Maquinas$ sudo kill 3021'),
      ],
      notas: 'Sin `-9`, el programa puede guardar antes de cerrarse. Con `-9`, no se entera.\n\nCada uno cierra lo suyo. Lo ajeno, con `sudo`.',
    },
    {
      titulo: 'Segundo plano: &',
      cuerpo: [
        consola('neo@nave:~/Maquinas$ sleep 300 &', '[1] …', 'neo@nave:~/Maquinas$ ps', '…sleep…'),
        pregunta('Se os ha olvidado el `&` y la terminal no contesta. ¿Qué hacéis?', '**Ctrl+C**, y repetir la orden con el `&`.'),
      ],
      notas: '`sleep` no hace nada, pero es perfecto para practicar. El número que contesta es su PID.',
    },
  ],
  ordenes: {
    ps: 'Los procesos de tu terminal',
    'ps -e': 'Todos',
    'ps -F': 'Con toda la información',
    'ps -u': 'Los de un usuario',
    top: 'En directo. Se sale con q',
    kill: 'Pide a un proceso que termine',
    'kill -9': 'Lo termina a la fuerza',
    '&': 'Lanza una orden en segundo plano',
    sleep: 'Espera unos segundos',
  },
  repaso: [
    ['Queréis ver todos los procesos con toda la información', 'ps -eF'],
    ['Queréis saber si hay algún firefox en marcha', 'ps -e | grep firefox'],
    ['Queréis cerrar el proceso 4521', 'kill 4521'],
    ['No hace caso', 'kill -9 4521'],
    ['Queréis saber quién se come el procesador', 'top'],
  ],
};
