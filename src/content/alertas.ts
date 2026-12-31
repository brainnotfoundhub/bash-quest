// Alerta roja: retos cortos que toda la clase resuelve a la vez. Uno por misión; cada uno pide solo
// lo que enseña hasta esa misión y parte de su escenario, así que el profesor puede lanzar los de
// las misiones que ya tenga abiertas. El enunciado dice qué se pide, nunca cómo hacerlo.

import type { IdPersonaje } from '../ui/nave/historia';
import { type ExtraDef, r } from './missions/types';

export interface AlertaDef extends ExtraDef {
  /** Misión de la que toma el escenario y las órdenes. */
  mision: string;
  /** Duración propuesta; el profesor puede cambiarla al lanzarla. */
  minutos: number;
  quien: IdPersonaje;
  /** Qué está pasando, en una frase: se lee en el aviso y en el proyector. */
  aviso: string;
  /** Qué se practica, para la lista del panel. */
  practica: string;
}

export const ALERTAS: readonly AlertaDef[] = [
  {
    id: 'alerta-01',
    mision: 'm01',
    minutos: 3,
    quien: 'tanque',
    titulo: 'Identifícate',
    aviso: 'El Nodo Cero va a cortar toda conexión que no se identifique.',
    practica: 'Mostrar usuario y fecha en una línea',
    enunciado: 'En **una sola línea**, muestra tu **usuario** y, después, la **fecha** y la hora.',
    validador: { t: 'ran', patron: r`^whoami\s*;\s*date\s*;?$` },
    solucion: { comandos: ['whoami ; date'] },
  },
  {
    id: 'alerta-02',
    mision: 'm02',
    minutos: 3,
    quien: 'trinity',
    titulo: 'Punto de encuentro',
    aviso: 'Se hunde una galería. Toda la tripulación se reúne en el muelle del faro.',
    practica: 'Llegar a un directorio lejano y listarlo',
    enunciado: 'Ve a `/opt/faro/sur/muelle` y **lista** lo que hay.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Estar en el muelle', t: 'cwd', ruta: '/opt/faro/sur/muelle' },
        { nombre: 'Listar lo que hay', t: 'ran', patron: r`^ls\b`, salida: r`farol\.txt` },
      ],
    },
    solucion: { comandos: ['cd /opt/faro/sur/muelle', 'ls'] },
  },
  {
    id: 'alerta-03',
    mision: 'm03',
    minutos: 3,
    quien: 'switch',
    titulo: 'Refugio de emergencia',
    aviso: 'Las perforadoras están encima. Hace falta un refugio antes de que entren.',
    practica: 'Crear directorios anidados y comprobarlos',
    enunciado: 'En `Taller`, crea `Refugio` y, dentro, `Agua` y `Armas`. Después, enseña `Refugio` con todos sus niveles.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Refugio construido', t: 'fs', asserts: [{ esCarpeta: '/home/neo/Taller/Refugio/Agua' }, { esCarpeta: '/home/neo/Taller/Refugio/Armas' }] },
        { nombre: 'Refugio en pantalla', t: 'ran', patron: r`^ls\s.*-R|^ls\s+-R`, salida: r`Agua +Armas` },
      ],
    },
    solucion: { comandos: ['mkdir -p Refugio/Agua Refugio/Armas', 'ls -R Refugio'] },
  },
  {
    id: 'alerta-04',
    mision: 'm04',
    minutos: 4,
    quien: 'apoc',
    titulo: 'La nave arde',
    aviso: 'El fuego ha llegado a la sala de planos. Queda tiempo para un viaje.',
    practica: 'Copiar con comodín y mover un directorio',
    enunciado: 'Copia los **tres planos** a `~/Refugio` y mueve allí el directorio `Motor` entero.',
    validador: {
      t: 'all',
      items: [
        {
          nombre: 'Planos copiados',
          t: 'fs',
          asserts: ['1', '2', '10'].flatMap((n) => [{ existe: `/home/neo/Refugio/plano${n}.txt` }, { existe: `/home/neo/NaveVieja/plano${n}.txt` }]),
        },
        { nombre: 'Motor a salvo', t: 'fs', asserts: [{ existe: '/home/neo/Refugio/Motor/Piezas/bobina.txt' }, { noExiste: '/home/neo/NaveVieja/Motor' }] },
      ],
    },
    solucion: { comandos: ['cp plano* ~/Refugio', 'mv Motor ~/Refugio'] },
  },
  {
    id: 'alerta-05',
    mision: 'm05',
    minutos: 4,
    quien: 'trinity',
    titulo: 'Cazar la señal',
    aviso: 'La señal se repite ahora mismo. Hay que aislarla antes de que se apague.',
    practica: 'Filtrar un registro y guardar el resultado',
    enunciado: 'Guarda en `senal.txt` **solo** las líneas de `registro.txt` que contienen `SENAL`, y enséñalo en pantalla.',
    validador: {
      t: 'all',
      items: [
        { nombre: 'Señal guardada', t: 'fs', asserts: [{ contenido: '/home/neo/Registros/senal.txt', regex: r`^(\d\d/12 09:09 puesto4 SENAL desconocida\n){4}$` }] },
        { nombre: 'Señal en pantalla', t: 'ran', patron: r`senal\.txt$`, salida: r`SENAL desconocida` },
      ],
    },
    solucion: { comandos: ['grep SENAL registro.txt > senal.txt', 'cat senal.txt'] },
  },
];
