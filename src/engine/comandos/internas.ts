// Las órdenes que cambian el estado del bash (carpeta, variables, usuario) o que lanzan otras.

import { claveCorrecta, identidad, usuario } from '../cuentas';
import { Estado } from '../estado';
import { terminar, procesos } from '../procesos';
import { formatearRuta, rutaAbsoluta } from '../rutas';
import { Salto } from '../shell';
import { ROOT } from '../usuarios';
import { condicion } from './condicion';
import { type Comando, type Ctx, MENSAJE, leerFichero, mirar } from './comun';

const uso = (c: Ctx, texto: string) => `${c.prefijo}${c.nombre}: ${texto}`;

const cd: Comando = (c) => {
  const est = c.estado;
  const args = c.args[0] === '--' ? c.args.slice(1) : c.args;
  if (args.length > 1) {
    c.error('DEMASIADOS_ARGUMENTOS', uso(c, 'demasiados argumentos'));
    return 1;
  }
  let [a] = args;
  if (a === '-') {
    if (!est.anterior) {
      c.error('NO_EXISTE', uso(c, 'OLDPWD no está establecido'));
      return 1;
    }
    a = formatearRuta(est.anterior);
    c.escribir(`${a}\n`);
  } else if (a?.startsWith('-')) {
    c.error('OPCION_INCORRECTA', `${uso(c, `${a.slice(0, 2)}: opción inválida`)}\ncd: uso: cd [-L|[-P [-e]]] [dir]`);
    return 2;
  }
  if (a === '') return 0;
  const ruta = c.resolver(a ?? est.casa);
  const n = c.vfs.mirar(ruta);
  const mal = !n.ok ? n.error : n.valor.tipo !== 'carpeta' ? 'NO_ES_CARPETA' : c.vfs.puede(n.valor, 1) ? null : 'DENEGADO';
  if (mal) {
    c.error(mal, uso(c, `${a ?? est.casa}: ${MENSAJE[mal]}`));
    return 1;
  }
  est.anterior = est.cwd;
  est.cwd = ruta;
  est.vars.set('PWD', { valor: formatearRuta(ruta), exportada: true });
  est.vars.set('OLDPWD', { valor: formatearRuta(est.anterior), exportada: true });
  return 0;
};

const pwd: Comando = (c) => {
  const mala = c.args.find((x) => /^-./.test(x) && !/^-[LP]+$/.test(x));
  if (mala) {
    c.error('OPCION_INCORRECTA', `${uso(c, `${mala.slice(0, 2)}: opción inválida`)}\npwd: uso: pwd [-LP]`);
    return 2;
  }
  c.escribir(`${formatearRuta(c.cwd)}\n`);
  return 0;
};

/** `exit` y `return`: número que devuelven, o `null` si no es un número. */
const numeroDe = (c: Ctx): number | null => {
  const [n] = c.args;
  if (n === undefined) return c.estado.codigo;
  if (/^-?\d+$/.test(n)) return Number(n);
  c.error('VALOR_INCORRECTO', uso(c, `${n}: se requiere un argumento numérico`));
  return null;
};
const exit: Comando = (c) => {
  throw new Salto('exit', numeroDe(c) ?? 2);
};
const volver: Comando = (c) => {
  const n = numeroDe(c);
  if (!c.estado.locales.length && !c.estado.incluido) {
    c.error('SINTAXIS', uso(c, "sólo se puede usar `return' desde una función o un script leído con `source'"));
    return 1;
  }
  throw new Salto('return', n ?? 2);
};
const saltar =
  (t: 'break' | 'continue'): Comando =>
  (c) => {
    if (!c.estado.bucles) {
      c.error('SINTAXIS', uso(c, 'sólo tiene significado en un ciclo «for», «while» o «until»'));
      return 0;
    }
    throw new Salto(t, Number(c.args[0]) || 1);
  };

const shift: Comando = (c) => {
  const n = c.args[0] === undefined ? 1 : Number(c.args[0]);
  if (n > c.estado.args.length) return 1;
  c.estado.args = c.estado.args.slice(n);
  return 0;
};

const NOMBRE = /^[A-Za-z_]\w*$/;
const entreComillas = (v: string) => (/^[\w./:@%+,=-]*$/.test(v) ? v : `'${v.replace(/'/g, "'\\''")}'`);

/** `export`, `local`: `nombre` o `nombre=valor`. */
const declarar =
  (como: 'export' | 'local'): Comando =>
  (c) => {
    const est = c.estado;
    if (como === 'local' && !est.locales.length) {
      c.error('SINTAXIS', uso(c, 'sólo se puede usar dentro de una función'));
      return 1;
    }
    if (como === 'export' && (!c.args.length || c.args[0] === '-p')) {
      for (const [n, v] of [...est.vars].sort(([a], [b]) => (a < b ? -1 : 1))) if (v.exportada) c.escribir(`declare -x ${n}="${v.valor}"\n`);
      return 0;
    }
    let codigo = 0;
    for (const a of c.args) {
      const i = a.indexOf('=');
      const nombre = i < 0 ? a : a.slice(0, i);
      if (!NOMBRE.test(nombre)) {
        c.error('VALOR_INCORRECTO', uso(c, `\`${a}': no es un identificador válido`));
        codigo = 1;
        continue;
      }
      if (como === 'local') {
        const guardadas = est.locales[est.locales.length - 1];
        if (!guardadas.has(nombre)) guardadas.set(nombre, est.vars.get(nombre));
        est.vars.set(nombre, { valor: i < 0 ? '' : a.slice(i + 1), exportada: false });
        continue;
      }
      if (i >= 0) est.escribir(nombre, a.slice(i + 1));
      const v = est.vars.get(nombre);
      if (v) v.exportada = true;
    }
    return codigo;
  };

const unset: Comando = (c) => {
  for (const n of c.args) {
    const m = /^([A-Za-z_]\w*)\[(\d+)\]$/.exec(n);
    const v = m && c.estado.vars.get(m[1]);
    if (m && v) {
      if (v.lista) delete v.lista[+m[2]];
    } else if (!n.startsWith('-') && !c.estado.vars.delete(n)) c.estado.funciones.delete(n);
  }
  return 0;
};

const set: Comando = (c) => {
  const est = c.estado;
  if (!c.args.length) {
    for (const [n, v] of [...est.vars].sort(([a], [b]) => (a < b ? -1 : 1))) c.escribir(`${n}=${v.lista ? `(${v.lista.map((x, i) => `[${i}]="${x}"`).join(' ')})` : entreComillas(v.valor)}\n`);
    return 0;
  }
  const args = [...c.args];
  while (args.length && /^[-+][a-z]+$/.test(args[0])) {
    const o = args.shift()!;
    if (o.includes('x')) est.traza = o.startsWith('-') ? '+' : '';
    else {
      c.aula('FUERA_DE_AULA', `La opción ${o} de «set» existe en bash, pero no está en este simulador.`);
      return 1;
    }
  }
  if (args[0] === '--') args.shift();
  else if (!args.length) return 0;
  est.args = args;
  return 0;
};

const env: Comando = (c) => {
  if (c.args.length && c.nombre === 'env') {
    c.aula('FUERA_DE_AULA', 'En este simulador, «env» solo enseña las variables.');
    return 1;
  }
  if (c.args.length) {
    const v = c.estado.vars.get(c.args[0]);
    if (v?.exportada) c.escribir(`${v.valor}\n`);
    return v?.exportada ? 0 : 1;
  }
  for (const [n, v] of c.estado.vars) if (v.exportada) c.escribir(`${n}=${v.valor}\n`);
  return 0;
};

const read: Comando = async (c) => {
  const est = c.estado;
  const args = [...c.args];
  let pregunta = '';
  let oculta = false;
  while (args[0]?.startsWith('-') && args[0].length > 1) {
    const o = args.shift()!;
    if (o === '--') break;
    for (let i = 1; i < o.length; i++) {
      if (o[i] === 'r') continue;
      if (o[i] === 's') oculta = true;
      else if (o[i] === 'p') {
        const p = i + 1 < o.length ? o.slice(i + 1) : args.shift();
        if (p === undefined) {
          c.error('FALTA_ARGUMENTO', `${uso(c, '-p: la opción requiere un argumento')}\nread: modo de empleo: read [-ers] [-a matriz] [-d delim] [-i texto] [-n ncars] [-N ncars] [-p prompt] [-t tiempo] [-u df] [nombre ...]`);
          return 2;
        }
        pregunta = p;
        break;
      } else {
        c.aula('FUERA_DE_AULA', `La opción -${o[i]} de «read» no está en este simulador.`);
        return 1;
      }
    }
  }
  const malo = args.find((n) => !/^[A-Za-z_]\w*(\[\w+\])?$/.test(n));
  if (malo !== undefined) {
    c.error('VALOR_INCORRECTO', uso(c, `\`${malo}': no es un identificador válido`));
    return 1;
  }
  let l: string | null;
  if (c.fuente) l = c.fuente.linea();
  else {
    if (pregunta) c.preguntar(pregunta);
    l = (await c.teclado?.leerLinea(oculta)) ?? null;
  }
  const nombres = args.length ? args : ['REPLY'];
  const guardar = (n: string, v: string) => {
    const m = /^(\w+)\[(\w+)\]$/.exec(n);
    if (m) est.escribir(m[1], v, Number(m[2]) || 0);
    else est.escribir(n, v);
  };
  let resto = (l ?? '').trim();
  if (!args.length) guardar('REPLY', l ?? '');
  else
    nombres.forEach((n, i) => {
      if (i === nombres.length - 1) return guardar(n, resto);
      const m = /^(\S*)\s*([\s\S]*)$/.exec(resto)!;
      guardar(n, m[1]);
      resto = m[2];
    });
  return l === null ? 1 : 0;
};

const test: Comando = (c) => {
  const args = [...c.args];
  if (c.nombre === '[' && args.pop() !== ']') {
    c.error('CONDICION', uso(c, "falta un `]'"));
    return 2;
  }
  const r = condicion(args, c);
  if (typeof r === 'boolean') return r ? 0 : 1;
  c.error('CONDICION', c.estado.sh ? uso(c, r.sh ?? r.error) : uso(c, r.error));
  return 2;
};

// ------------------------------------------------------------------ otros usuarios

const TICKET = (quien: string) => rutaAbsoluta(`/run/sudo/ts/${quien}`);

const USO_SUDO = `usage: sudo -h | -K | -k | -V
usage: sudo -v [-ABkNnS] [-g group] [-h host] [-p prompt] [-u user]
usage: sudo -l [-ABkNnS] [-g group] [-h host] [-p prompt] [-U user]
            [-u user] [command [arg ...]]
usage: sudo [-ABbEHkNnPS] [-r role] [-t type] [-C num] [-D directory]
            [-g group] [-h host] [-p prompt] [-R directory] [-T timeout]
            [-u user] [VAR=value] [-i | -s] [command [arg ...]]
usage: sudo -e [-ABkNnS] [-r role] [-t type] [-C num] [-D directory]
            [-g group] [-h host] [-p prompt] [-R directory] [-T timeout]
            [-u user] file ...`;

/** Pide una contraseña sin enseñarla. `null` con Ctrl+C. */
export async function pedirClave(c: Ctx, texto: string): Promise<string | null> {
  c.preguntar(texto);
  return (await c.teclado?.leerLinea(true)) ?? null;
}

/** Contraseña de `sudo`: vale un rato, y mientras no la vuelve a pedir. */
async function autorizado(c: Ctx): Promise<boolean> {
  const { usuario: yo, uid, grupos } = c.vfs.quien;
  if (uid === 0 || c.vfs.buscar(TICKET(yo))) return true;
  for (let i = 1; i <= 3; i++) {
    const clave = await pedirClave(c, `[sudo] contraseña para ${yo}: `);
    if (clave === null) {
      if (!c.interrupcion?.pendiente) c.error('CLAVE_INCORRECTA', 'sudo: se requiere una contraseña');
      return false;
    }
    if (claveCorrecta(c.vfs, yo, clave)) {
      if (!grupos.has('sudo')) {
        c.error('HACE_FALTA_ROOT', `${yo} no está en el archivo sudoers.`);
        return false;
      }
      c.vfs.crearCarpeta(rutaAbsoluta('/run/sudo/ts'));
      c.vfs.escribirFichero(TICKET(yo), '');
      return true;
    }
    c.error('CLAVE_INCORRECTA', i < 3 ? 'Lo siento, pruebe otra vez.' : 'sudo: 3 intentos de contraseña incorrectos');
  }
  return false;
}

const sudo: Comando = async (c) => {
  const args = [...c.args];
  let quien = ROOT;
  let sesion: '' | 'i' | 's' = '';
  while (args[0]?.startsWith('-')) {
    const o = args.shift()!;
    if (o === '-k' || o === '-K') {
      const r = TICKET(c.vfs.quien.usuario);
      const madre = c.vfs.buscar({ partes: r.partes.slice(0, -1) });
      if (madre?.tipo === 'carpeta') madre.hijos.delete(c.vfs.quien.usuario);
      if (!args.length) return 0;
    } else if (o === '-u') {
      const q = identidad(c.vfs, args[0] ?? '');
      if (!q) {
        c.error('NO_EXISTE_USUARIO', args[0] === undefined ? USO_SUDO : `sudo: usuario desconocido ${args[0]}\nsudo: error al inicializar el complemento de auditoría sudoers_audit`);
        return 1;
      }
      quien = q;
      args.shift();
    } else if (o === '-v') return (await autorizado(c)) ? 0 : 1;
    else if (o === '-i' || o === '-s') sesion = o[1] as 'i' | 's';
    else if (o === '--') break;
    else {
      c.aula('FUERA_DE_AULA', `La opción ${o} de «sudo» no está en este simulador.`);
      return 1;
    }
  }
  if (!args.length && !sesion) {
    c.error('FALTA_ARGUMENTO', USO_SUDO);
    return 1;
  }
  if (!(await autorizado(c))) return 1;
  if (!args.length) {
    abrirSesion(c, quien.usuario, sesion === 'i');
    return 0;
  }
  return c.lanzar(args, quien);
};

/** El terminal pasa a otro usuario. */
function abrirSesion(c: Ctx, nombre: string, login: boolean): void {
  const q = identidad(c.vfs, nombre) ?? ROOT;
  const u = usuario(c.vfs, nombre);
  const casa = rutaAbsoluta(u?.casa ?? '/root');
  const est = Estado.deUsuario(c.vfs, q, c.cwd);
  if (login) {
    if (c.vfs.esCarpeta(casa)) {
      est.cwd = casa;
      est.vars.set('PWD', { valor: formatearRuta(casa), exportada: true });
    } else c.error('NO_EXISTE', `su: warning: cannot change directory to ${u?.casa}: ${MENSAJE.NO_EXISTE}`);
  }
  est.sh = /\/(da)?sh$/.test(u?.shell ?? '');
  if (est.sh) est.nombre = 'sh';
  c.shell.abrir(est);
}

const su: Comando = async (c) => {
  const args = [...c.args];
  let login = false;
  let orden: string | null = null;
  const nombres: string[] = [];
  while (args.length) {
    const a = args.shift()!;
    if (a === '-' || a === '-l' || a === '--login') login = true;
    else if (a === '-c') orden = args.shift() ?? '';
    else if (a.startsWith('-')) {
      c.error('OPCION_INCORRECTA', `su: opción incorrecta -- «${a[1]}»\nPruebe 'su --help' para más información.`);
      return 1;
    } else nombres.push(a);
  }
  const nombre = nombres[0] ?? 'root';
  const u = usuario(c.vfs, nombre);
  if (!u) {
    c.error('NO_EXISTE_USUARIO', `su: el usuario ${nombre} no existe o la entrada del usuario no contiene todos los campos requeridos`);
    return 1;
  }
  if (c.vfs.quien.uid !== 0) {
    const clave = await pedirClave(c, 'Contraseña: ');
    if (clave === null && c.interrupcion?.pendiente) return 130;
    if (clave === null || !claveCorrecta(c.vfs, nombre, clave)) {
      c.error('CLAVE_INCORRECTA', 'su: Fallo de autenticación');
      return 1;
    }
  }
  if (/nologin$/.test(u.shell)) {
    c.error('VALOR_INCORRECTO', 'Actualmente esta cuenta no está disponible.');
    return 1;
  }
  if (/false$/.test(u.shell)) return 1;
  if (orden !== null) {
    const q = identidad(c.vfs, nombre)!;
    return c.lanzar(['bash', '-c', orden], q);
  }
  abrirSesion(c, nombre, login);
  return 0;
};

// ------------------------------------------------------------------ scripts

const bash: Comando = async (c) => {
  const args = [...c.args];
  const sh = c.nombre === 'sh';
  let traza = false;
  let eco = false;
  let orden: string | null = null;
  while (args[0]?.startsWith('-') && args[0].length > 1) {
    const o = args.shift()!;
    if (o === '--') break;
    for (const x of o.slice(1)) {
      if (x === 'x') traza = true;
      else if (x === 'v') eco = true;
      else if (x === 'c') {
        const t = args.shift();
        if (t === undefined) {
          c.error('FALTA_ARGUMENTO', `${c.nombre}: -c: la opción requiere un argumento`);
          return 2;
        }
        orden = t;
      } else {
        c.aula('FUERA_DE_AULA', `La opción ${o} de «${c.nombre}» existe en Linux, pero no está en este simulador.`);
        return 1;
      }
    }
  }
  if (orden !== null) return c.script(args[0] ?? `${c.nombre}: -c`, orden, args.slice(1), { sh, traza, eco });
  const [f] = args;
  if (f === undefined) {
    if (c.fuente) return c.script(c.nombre, c.fuente.todo(), [], { sh, traza, eco });
    const est = c.estado.hijo(c.nombre, []);
    est.nivel = 0;
    est.sh = sh;
    est.traza = traza ? '+' : '';
    c.shell.abrir(est);
    return 0;
  }
  const r = leerFichero(c, f);
  if (!r.ok) {
    if (sh) c.error(r.error, `sh: 0: cannot open ${f}: ${r.error === 'NO_EXISTE' ? 'No such file' : r.error === 'DENEGADO' ? 'Permission denied' : 'Is a directory'}`);
    else c.error(r.error, `${r.error === 'ES_CARPETA' ? `${f}: ${f}` : `bash: ${f}`}: ${MENSAJE[r.error]}`);
    return sh ? 2 : r.error === 'NO_EXISTE' ? 127 : 126;
  }
  if (r.valor.startsWith('\x7fELF')) {
    c.error('INTERPRETE', `${f}: ${f}: no se puede ejecutar el fichero binario`);
    return 126;
  }
  return c.script(f, r.valor, args.slice(1), { sh, traza, eco });
};

const source: Comando = (c) => {
  const [f, ...args] = c.args;
  if (f === undefined) {
    c.error('FALTA_ARGUMENTO', `${uso(c, 'se requiere un argumento de nombre de archivo')}\n${c.nombre}: modo de empleo: ${c.nombre} nombredearchivo [argumentos]`);
    return 2;
  }
  if (c.estado.sh && c.nombre === 'source') {
    c.error('ORDEN_NO_ENCONTRADA', `${c.prefijo}source: not found`);
    return 127;
  }
  const r = leerFichero(c, f);
  if (!r.ok) {
    c.error(r.error, r.error === 'ES_CARPETA' ? uso(c, `${f}: es un directorio`) : `${c.prefijo}${f}: ${MENSAJE[r.error]}`);
    return 1;
  }
  return c.incluir(f, r.valor, args);
};

const nano: Comando = async (c) => {
  const args = c.args.filter((a) => !a.startsWith('-'));
  if (args.length !== c.args.length) {
    c.aula('FUERA_DE_AULA', 'En este simulador, «nano» se usa sin opciones.');
    return 1;
  }
  if (!c.editor || !c.aPantalla) {
    c.aula('FUERA_DE_AULA', 'Aquí no se puede abrir un editor.');
    return 1;
  }
  const [f = ''] = args;
  const n = f ? mirar(c, f) : null;
  let contenido = '';
  let aviso = f ? 'Archivo nuevo' : 'Bienvenido a nano. Para ver la ayuda básica, pulse Ctrl+G.';
  let puedeGuardar = true;
  if (n?.ok) {
    if (n.valor.tipo === 'carpeta') {
      c.error('ES_CARPETA', '');
      aviso = `«${f}» es un directorio`;
    } else {
      const r = c.vfs.leer(n.valor);
      if (r.ok) {
        contenido = r.valor;
        const l = contenido.split('\n').length - (contenido.endsWith('\n') ? 1 : 0);
        aviso = l === 1 ? '1 línea leída' : `${l} líneas leídas`;
        puedeGuardar = c.vfs.puede(n.valor, 2);
        if (!puedeGuardar) aviso = `El fichero «${f}» no es de escritura`;
      } else aviso = `Error al leer ${f}: ${MENSAJE.DENEGADO}`;
    }
  } else if (n && n.error !== 'NO_EXISTE') aviso = `Error al leer ${f}: ${MENSAJE[n.error]}`;
  else if (n && f) {
    const k = c.vfs.carpetaPara(c.resolver(f));
    if (!k.ok) aviso = k.error === 'DENEGADO' ? `El directorio «${f.replace(/\/?[^/]*$/, '') || '.'}» no es de escritura` : `El directorio «${f.replace(/\/?[^/]*$/, '') || '.'}» no existe`;
  }
  await c.editor.abrir({
    ruta: f ? formatearRuta(c.resolver(f)) : '',
    nombre: f,
    contenido,
    aviso,
    guardar: (texto, otro) => {
      const nombre = otro ?? f;
      const r = c.vfs.escribir(c.resolver(nombre), texto);
      return r.ok ? null : `Error al escribir «${nombre}»: ${MENSAJE[r.error]}`;
    },
  });
  return 0;
};

// ------------------------------------------------------------------ kill

const SENALES: Record<string, number> = { HUP: 1, INT: 2, QUIT: 3, KILL: 9, TERM: 15, CONT: 18, STOP: 19 };

const kill: Comando = (c) => {
  const args = [...c.args];
  let senal = 15;
  if (args[0] === '-l') {
    c.escribir(' 1) SIGHUP\t 2) SIGINT\t 3) SIGQUIT\t 9) SIGKILL\t15) SIGTERM\n');
    return 0;
  }
  if (/^-./.test(args[0] ?? '')) {
    const o = args.shift()!;
    const texto = /^-[sn]$/.test(o) ? (args.shift() ?? '') : o.slice(1);
    const n = /^\d+$/.test(texto) ? Number(texto) : SENALES[texto.toUpperCase().replace(/^SIG/, '')];
    if (n === undefined || n > 64) {
      c.error('OPCION_INCORRECTA', uso(c, `${texto}: especificación de señal inválida`));
      return 1;
    }
    senal = n;
  }
  if (!args.length) {
    c.error('FALTA_ARGUMENTO', 'kill: modo de empleo: kill [-s id_señal | -n num_señal | -id_señal] pid | idtrabajo ... o kill -l [id_señal]');
    return 2;
  }
  let codigo = 0;
  const mal = (e: Parameters<Ctx['error']>[0], t: string) => {
    c.error(e, uso(c, t));
    codigo = 1;
  };
  for (const a of args) {
    let pid = Number(a);
    if (a.startsWith('%')) {
      const { trabajos } = c.estado;
      const t = a === '%%' || a === '%+' || a === '%' ? trabajos.at(-1) : trabajos.find((x) => String(x.n) === a.slice(1));
      if (!t || t.estado !== 'vivo') {
        mal('NO_EXISTE_PROCESO', `${a}: no existe ese trabajo`);
        continue;
      }
      ({ pid } = t);
    } else if (!/^-?\d+$/.test(a)) {
      mal('VALOR_INCORRECTO', `${a}: los argumentos deben ser IDs de procesos o trabajos`);
      continue;
    }
    const { quien } = c.vfs;
    const abierto = c.shell.bashAbiertos().find((x) => x.pid === pid);
    if (abierto) {
      // bash no hace caso a SIGTERM; con -9, se cierra.
      if (senal === 9) throw new Salto('exit', 137);
      continue;
    }
    const p = procesos(c.vfs).find((x) => x.pid === pid);
    if (!p) mal('NO_EXISTE_PROCESO', `(${a}) - No existe el proceso`);
    else if (quien.uid !== 0 && p.usuario !== quien.usuario) mal('HACE_FALTA_ROOT', `(${a}) - Operación no permitida`);
    else if (![0, 18, 19].includes(senal) && pid !== 1 && !p.orden.startsWith('[') && (senal === 9 || p.caracter !== 'terco')) {
      terminar(c.vfs, pid, () => c.shell.nuevoPid());
      c.shell.trabajoMatado(c.estado, pid, senal);
    }
  }
  return codigo;
};

/** Las órdenes que necesitan el estado del bash. */
export const ORDENES_SHELL: Readonly<Record<string, Comando>> = {
  cd,
  pwd,
  exit,
  return: volver,
  break: saltar('break'),
  continue: saltar('continue'),
  shift,
  export: declarar('export'),
  local: declarar('local'),
  unset,
  set,
  env,
  printenv: env,
  read,
  test,
  '[': test,
  true: () => 0,
  ':': () => 0,
  false: () => 1,
  sudo,
  su,
  bash,
  sh: bash,
  source,
  '.': source,
  nano,
  kill,
};
