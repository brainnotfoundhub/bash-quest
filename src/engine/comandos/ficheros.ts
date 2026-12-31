// Crear, copiar, mover y borrar.

import { type RutaAbs, formatearRuta, nombreFinal, rutaPadre } from '../rutas';
import { propiedadNueva } from '../usuarios';
import type { Carpeta, ErrorVfs, Nodo } from '../vfs';
import { type Comando, type Ctx, MENSAJE, base, mirar, opciones, prueba, unir } from './comun';

const igual = (a: RutaAbs, b: RutaAbs) => formatearRuta(a) === formatearRuta(b);
const dentro = (hija: RutaAbs, madre: RutaAbs) => madre.partes.every((p, i) => hija.partes[i] === p);

export const mkdir: Comando = (c) => {
  const o = opciones(c, { cortas: 'p', largas: { parents: 'p' }, otras: 'mvZ', otrasLargas: ['mode', 'verbose'] });
  if (!o) return 1;
  if (!o.resto.length) return falta(c, 'falta un operando');
  let codigo = 0;
  for (const texto of o.resto) {
    const ruta = c.resolver(texto);
    const mal = (e: ErrorVfs | 'YA_EXISTE', hasta = texto) => {
      c.error(e, `mkdir: no se puede crear el directorio «${hasta}»: ${e === 'YA_EXISTE' ? 'El archivo ya existe' : MENSAJE[e]}`);
      codigo = 1;
    };
    if (texto === '') {
      mal('NO_EXISTE');
      continue;
    }
    if (!o.op.has('p')) {
      if (c.vfs.mirar(ruta).ok) mal('YA_EXISTE');
      else {
        const k = c.vfs.carpetaPara(ruta);
        if (k.ok) c.vfs.poner(k.valor, c.vfs.carpetaNueva(nombreFinal(ruta)));
        else mal(k.error);
      }
      continue;
    }
    for (let i = 1; i <= ruta.partes.length; i++) {
      const parcial = { partes: ruta.partes.slice(0, i) };
      const n = c.vfs.mirar(parcial);
      if (n.ok && n.valor.tipo === 'carpeta') continue;
      const hasta = texto.replace(/\/+$/, '').split('/').slice(0, i - ruta.partes.length || undefined).join('/');
      if (n.ok) {
        mal(i === ruta.partes.length ? 'YA_EXISTE' : 'NO_ES_CARPETA', hasta);
        break;
      }
      const k = c.vfs.carpetaPara(parcial);
      if (!k.ok) {
        mal(k.error, hasta);
        break;
      }
      c.vfs.poner(k.valor, c.vfs.carpetaNueva(nombreFinal(parcial)));
    }
  }
  return codigo;
};

function falta(c: Ctx, texto: string): number {
  c.error('FALTA_ARGUMENTO', `${c.nombre}: ${texto}\n${prueba(c)}`);
  return 1;
}

export const rmdir: Comando = (c) => {
  const o = opciones(c, { otras: 'pv', otrasLargas: ['parents', 'verbose', 'ignore-fail-on-non-empty'] });
  if (!o) return 1;
  if (!o.resto.length) return falta(c, 'falta un operando');
  let codigo = 0;
  for (const texto of o.resto) {
    const n = mirar(c, texto);
    const ruta = c.resolver(texto);
    const mal = (e: ErrorVfs | 'NO_VACIO' | 'VALOR_INCORRECTO', m: string) => {
      c.error(e, `rmdir: fallo al borrar '${texto}': ${m}`);
      codigo = 1;
    };
    if (!n.ok) mal(n.error, MENSAJE[n.error]);
    else if (n.valor.tipo !== 'carpeta') mal('NO_ES_CARPETA', MENSAJE.NO_ES_CARPETA);
    else if (/(^|\/)\.$/.test(texto)) mal('VALOR_INCORRECTO', 'Argumento inválido');
    else if (n.valor.hijos.size) mal('NO_VACIO', 'El directorio no está vacío');
    else {
      const k = c.vfs.carpetaPara(ruta);
      if (!k.ok) mal(k.error, MENSAJE[k.error]);
      else c.vfs.quitar(k.valor, nombreFinal(ruta));
    }
  }
  return codigo;
};

export const rm: Comando = async (c) => {
  const o = opciones(c, { cortas: 'rRf', largas: { recursive: 'r', force: 'f' }, otras: 'iIdv', otrasLargas: ['verbose', 'interactive', 'dir', 'no-preserve-root'] });
  if (!o) return 1;
  const fuerza = o.op.has('f');
  const recursivo = o.op.has('r') || o.op.has('R');
  if (!o.resto.length) return fuerza ? 0 : falta(c, 'falta un operando');
  let codigo = 0;
  for (const texto of o.resto) {
    const mal = (e: ErrorVfs | 'FALTA_R', donde = texto) => {
      c.error(e, `rm: no se puede borrar '${donde}': ${e === 'FALTA_R' ? MENSAJE.ES_CARPETA : MENSAJE[e]}`);
      codigo = 1;
    };
    const n = mirar(c, texto);
    const ruta = c.resolver(texto);
    if (!n.ok) {
      if (!(fuerza && n.error === 'NO_EXISTE')) mal(n.error);
      continue;
    }
    if (n.valor.tipo === 'carpeta') {
      if (!recursivo) {
        mal('FALTA_R');
        continue;
      }
      if (!ruta.partes.length) {
        c.error('DENEGADO', `rm: es peligroso operar recursivamente sobre '/'${/^\/+$/.test(texto) ? '' : ` (igual que '${texto}')`}\nrm: utilice --no-preserve-root para saltarse esta medida de seguridad`);
        codigo = 1;
        continue;
      }
      if (/(^|\/)\.\.?\/*$/.test(texto)) {
        c.error('VALOR_INCORRECTO', `rm: se rechaza borrar el directorio '.' o '..': se salta '${texto}'`);
        codigo = 1;
        continue;
      }
    } else if (!fuerza && !c.vfs.puede(n.valor, 2)) {
      c.escribir(`rm: ¿borrar el fichero regular '${texto}'  protegido contra escritura? (s/n) `);
      const r = await c.teclado?.leerLinea();
      if (!/^s/i.test(r ?? '')) continue;
    }
    const k = c.vfs.carpetaPara(ruta);
    if (!k.ok) mal(k.error);
    else borrar(c, k.valor, n.valor, texto, mal);
  }
  return codigo;
};

/** Borra lo que se puede y avisa de lo que no. */
function borrar(c: Ctx, madre: Carpeta, n: Nodo, texto: string, mal: (e: ErrorVfs, donde: string) => void): void {
  if (n.tipo === 'carpeta' && n.hijos.size) {
    if (!c.vfs.puede(n, 2) || !c.vfs.puede(n, 1)) return mal('DENEGADO', texto);
    for (const h of [...n.hijos.values()]) borrar(c, n, h, unir(texto, h.nombre), mal);
    if (n.hijos.size) return;
  }
  c.vfs.quitar(madre, n.nombre);
}

export const touch: Comando = (c) => {
  const o = opciones(c, { otras: 'acdhmrt', otrasLargas: ['date', 'no-create', 'reference', 'time'] });
  if (!o) return 1;
  if (!o.resto.length) return falta(c, 'falta un archivo como argumento');
  let codigo = 0;
  for (const texto of o.resto) {
    const n = mirar(c, texto);
    let e: ErrorVfs | null = null;
    if (n.ok) {
      if (c.vfs.puede(n.valor, 2)) n.valor.mtime = c.vfs.reloj.ahora();
      else e = 'DENEGADO';
    } else if (n.error !== 'NO_EXISTE' || texto.endsWith('/') || texto === '') e = n.error;
    else {
      const r = c.vfs.escribir(c.resolver(texto), '');
      if (!r.ok) e = r.error;
    }
    if (e) {
      c.error(e, `touch: no se puede efectuar \`touch' sobre '${texto}': ${MENSAJE[e]}`);
      codigo = 1;
    }
  }
  return codigo;
};

/** Copia de un nodo, con dueño quien la hace. */
function copiar(c: Ctx, n: Nodo, nombre: string): Nodo {
  const mtime = c.vfs.reloj.ahora();
  const p = { ...propiedadNueva(c.vfs.quien, n.tipo === 'carpeta'), modo: n.modo & ~(c.vfs.quien.uid ? 0o002 : 0o022) };
  if (n.tipo === 'fichero') return { tipo: 'fichero', nombre, contenido: n.contenido, mtime, ...p };
  return { tipo: 'carpeta', nombre, mtime, ...p, hijos: new Map([...n.hijos.values()].map((h) => [h.nombre, copiar(c, h, h.nombre)])) };
}

/** Lo que comparten `cp` y `mv`: a dónde va cada origen y qué se puede sobrescribir. */
const trasladar =
  (mover: boolean): Comando =>
  (c) => {
    const o = opciones(c, {
      cortas: mover ? 'f' : 'rRf',
      largas: mover ? { force: 'f' } : { recursive: 'r', force: 'f' },
      otras: mover ? 'bintuvST' : 'abdilnpstuvxHLPST',
      otrasLargas: ['interactive', 'verbose', 'update', 'no-clobber', 'backup', 'archive', 'preserve', 'target-directory'],
    });
    if (!o) return 1;
    const cmd = c.nombre;
    if (!o.resto.length) return falta(c, 'falta un archivo como argumento');
    if (o.resto.length === 1) return falta(c, `falta el operando archivo de destino después de '${o.resto[0]}'`);
    const origenes = o.resto.slice(0, -1);
    const destino = o.resto[o.resto.length - 1];
    const d = mirar(c, destino);
    const aCarpeta = d.ok && d.valor.tipo === 'carpeta';
    if (origenes.length > 1 && !aCarpeta) {
      const e = d.ok ? 'NO_ES_CARPETA' : d.error;
      c.error(e, `${cmd}: target '${destino}': ${MENSAJE[e]}`);
      return 1;
    }
    let codigo = 0;
    const mal = (e: Parameters<Ctx['error']>[0], texto: string) => {
      c.error(e, `${cmd}: ${texto}`);
      codigo = 1;
    };
    for (const org of origenes) {
      const n = mirar(c, org);
      if (!n.ok) {
        mal(n.error, `no se puede efectuar \`stat' sobre '${org}': ${MENSAJE[n.error]}`);
        continue;
      }
      const nodo = n.valor;
      const carpeta = nodo.tipo === 'carpeta';
      if (carpeta && !mover && !o.op.has('r') && !o.op.has('R')) {
        mal('FALTA_R', `-r not specified; omitting directory '${org}'`);
        continue;
      }
      const final = aCarpeta ? unir(destino, base(org)) : destino;
      const rOrg = c.resolver(org);
      const rFin = c.resolver(final);
      const noPuede = (e: ErrorVfs) =>
        mal(e, mover ? `no se puede mover '${org}' a '${final}': ${MENSAJE[e]}` : `no se puede crear el ${carpeta ? 'directorio' : 'fichero regular'} '${final}': ${MENSAJE[e]}`);
      const previo = aCarpeta ? c.vfs.mirar(rFin) : d;
      if (previo.ok && igual(rOrg, rFin)) {
        mal('MISMO_FICHERO', `'${org}' y '${final}' son el mismo fichero`);
        continue;
      }
      if (carpeta && dentro(rFin, rOrg)) {
        mal('DENTRO_DE_SI_MISMO', mover ? `no se puede mover '${org}' a un directorio de sí mismo, '${final}'` : `no se puede copiar un directorio, '${org}', dentro de sí mismo, '${final}'`);
        continue;
      }
      if (!carpeta && !previo.ok && final.endsWith('/')) {
        noPuede('NO_ES_CARPETA');
        continue;
      }
      if (previo.ok && carpeta !== (previo.valor.tipo === 'carpeta')) {
        if (carpeta) mal('NO_ES_CARPETA', `no se puede sobreescribir el no directorio '${final}' con el directorio '${org}'`);
        else mal('ES_CARPETA', `no se puede sobreescribir el directorio '${final}' con un no directorio`);
        continue;
      }
      if (!mover && !c.vfs.puede(nodo, 4)) {
        mal('DENEGADO', carpeta ? `no se puede acceder a '${org}': ${MENSAJE.DENEGADO}` : `no se puede abrir '${org}' para lectura: ${MENSAJE.DENEGADO}`);
        continue;
      }
      if (previo.ok && carpeta) {
        const viejo = previo.valor as Carpeta;
        if (mover && viejo.hijos.size) {
          mal('NO_VACIO', `no se puede sobreescribir '${final}': El directorio no está vacío`);
          continue;
        }
        if (!mover) {
          if (!c.vfs.puede(viejo, 2)) noPuede('DENEGADO');
          else mezclar(c, nodo as Carpeta, viejo);
          continue;
        }
      }
      if (previo.ok && !carpeta && !mover) {
        const r = c.vfs.escribir(rFin, (nodo as { contenido: string }).contenido);
        if (!r.ok) noPuede(r.error);
        continue;
      }
      const k = c.vfs.carpetaPara(rFin);
      if (!k.ok) {
        noPuede(k.error);
        continue;
      }
      if (!mover) {
        c.vfs.poner(k.valor, copiar(c, nodo, nombreFinal(rFin)));
        continue;
      }
      const de = rutaPadre(rOrg) ? c.vfs.carpetaPara(rOrg) : ({ ok: false, error: 'DENEGADO' } as const);
      if (!de.ok) {
        noPuede(de.error);
        continue;
      }
      c.vfs.quitar(de.valor, nodo.nombre);
      nodo.nombre = nombreFinal(rFin);
      c.vfs.poner(k.valor, nodo);
    }
    return codigo;
  };

/** `cp -r` sobre una carpeta que ya tiene ese nombre: se suma a lo que hay. */
function mezclar(c: Ctx, de: Carpeta, a: Carpeta): void {
  for (const h of de.hijos.values()) {
    const previo = a.hijos.get(h.nombre);
    if (h.tipo === 'carpeta' && previo?.tipo === 'carpeta') mezclar(c, h, previo);
    else c.vfs.poner(a, copiar(c, h, h.nombre));
  }
}

export const cp = trasladar(false);
export const mv = trasladar(true);
