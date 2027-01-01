// Red del mapa de misiones, dibujada como un plano de metro: dónde está cada estación, por dónde van
// las vías y qué línea agrupa cada bloque de misiones. Solo ambientación: no cambia reglas.

/** Medidas del plano, en unidades propias. Todo lo demás se coloca en % de estas medidas. */
export const PLANO = { ancho: 1900, alto: 680 };

export type Punto = readonly [x: number, y: number];

export interface Estacion {
  punto: Punto;
  /** Lado en el que va el nombre. */
  nombre: 'abajo' | 'arriba' | 'derecha';
  /** Final del ramal del reto extra. La Prueba no tiene. */
  ramal?: Punto;
}

/** Una por misión, en orden, y La Prueba al final. */
export const ESTACIONES: Estacion[] = [
  { punto: [120, 550], nombre: 'abajo', ramal: [154, 516] },
  { punto: [325, 550], nombre: 'abajo', ramal: [359, 516] },
  { punto: [530, 550], nombre: 'abajo', ramal: [564, 516] },
  { punto: [730, 460], nombre: 'derecha', ramal: [696, 426] },
  { punto: [730, 330], nombre: 'derecha', ramal: [696, 364] },
  { punto: [630, 210], nombre: 'derecha', ramal: [596, 244] },
  { punto: [420, 160], nombre: 'arriba', ramal: [454, 194] },
  { punto: [190, 160], nombre: 'arriba', ramal: [224, 194] },
  { punto: [370, 400], nombre: 'abajo', ramal: [404, 366] },
  { punto: [585, 400], nombre: 'abajo', ramal: [619, 366] },
  { punto: [1000, 400], nombre: 'arriba', ramal: [1034, 434] },
  { punto: [1212, 400], nombre: 'arriba', ramal: [1178, 434] },
  { punto: [1386, 530], nombre: 'abajo', ramal: [1420, 496] },
  { punto: [1530, 430], nombre: 'derecha', ramal: [1496, 396] },
  { punto: [1530, 310], nombre: 'derecha', ramal: [1496, 344] },
  { punto: [1440, 200], nombre: 'derecha', ramal: [1406, 234] },
  { punto: [1260, 160], nombre: 'arriba', ramal: [1294, 194] },
  { punto: [1080, 160], nombre: 'arriba', ramal: [1114, 194] },
  { punto: [880, 160], nombre: 'arriba' },
];

/** Curvas de la vía que sale de cada estación (por número de misión) hacia la siguiente. */
const CURVAS: Record<number, Punto[]> = {
  3: [[640, 550]],
  5: [[730, 310]],
  6: [[580, 160]],
  8: [[190, 310], [280, 400]],
  12: [[1342, 530]],
  13: [[1430, 530]],
  15: [[1530, 290]],
  16: [[1400, 160]],
};

/** Vía de la misión `n` a la siguiente. */
export const tramo = (n: number): Punto[] => [ESTACIONES[n - 1].punto, ...(CURVAS[n] ?? []), ESTACIONES[n].punto];

export interface Linea {
  nombre: string;
  /** Primera y última misión. */
  desde: number;
  hasta: number;
  color: string;
}

export const LINEAS: Linea[] = [
  { nombre: 'La terminal', desde: 1, hasta: 5, color: '#2ee66b' },
  { nombre: 'Las puertas', desde: 6, hasta: 9, color: '#35e0cf' },
  { nombre: 'El equipo', desde: 10, hasta: 12, color: '#c2f24a' },
  { nombre: 'Los scripts', desde: 13, hasta: 19, color: '#ff7b74' },
];

export const lineaDe = (n: number): Linea => LINEAS.find((l) => n >= l.desde && n <= l.hasta) ?? LINEAS[LINEAS.length - 1];

/** Trazado SVG que pasa por los puntos con las esquinas redondeadas. */
export function trazado(puntos: Punto[], radio: number): string {
  let d = `M${puntos[0].join(' ')}`;
  for (let i = 1; i < puntos.length - 1; i++) {
    const p = puntos[i];
    const hacia = (q: Punto) => {
      const largo = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const k = Math.min(radio, largo / 2) / largo;
      return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k].map((v) => Math.round(v * 10) / 10).join(' ');
    };
    d += `L${hacia(puntos[i - 1])}Q${p.join(' ')} ${hacia(puntos[i + 1])}`;
  }
  return `${d}L${puntos[puntos.length - 1].join(' ')}`;
}

/** Vaivén del tren en su tramo (0 a 1), con una parada en cada estación. Ida y vuelta: 9 s. */
export function posicionTren(s: number): number {
  const q = (s / 9) % 1;
  const suave = (v: number) => {
    const u = Math.min(1, Math.max(0, v));
    return u * u * (3 - 2 * u);
  };
  return q < 0.5 ? suave((q - 0.05) / 0.4) : 1 - suave((q - 0.55) / 0.4);
}
