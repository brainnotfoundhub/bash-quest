// El editor nano, encima del terminal: mismas teclas, mismos avisos y mismas preguntas que el 7.2.
// ^W (buscar) no sale en la ayuda: en el navegador cierra la pestaña.

import { useEffect, useRef, useState } from 'react';
import type { Editor } from '../../engine';
import './EditorTexto.css';

export type DatosEditor = Parameters<Editor['abrir']>[0];

/** `nombre`: pregunta con qué nombre guardar. `salir`: pregunta si guarda antes de salir. */
type Modo = 'texto' | 'nombre' | 'salir';
type Tecla = 'g' | 'o' | 'k' | 'u' | 'c' | 'x' | 's' | 'n' | 'intro';

const BARRA: Record<Modo, [Tecla, string, string][]> = {
  texto: [['g', '^G', 'Ayuda'], ['o', '^O', 'Guardar'], ['k', '^K', 'Cortar'], ['x', '^X', 'Salir'], ['c', '^C', 'Ubicación'], ['u', '^U', 'Pegar']],
  nombre: [['intro', 'Intro', 'Guardar'], ['c', '^C', 'Cancelar']],
  salir: [['s', 'S', 'Sí'], ['n', 'N', 'No'], ['c', '^C', 'Cancelar']],
};
const AYUDA = 'El signo ^ es la tecla Ctrl: ^O guarda y ^X sale';

export function EditorTexto({ datos, alCerrar }: { datos: DatosEditor; alCerrar: () => void }) {
  const [texto, setTexto] = useState(datos.contenido);
  const [guardado, setGuardado] = useState(datos.contenido);
  const [nombre, setNombre] = useState(datos.nombre);
  const [escrito, setEscrito] = useState('');
  const [modo, setModo] = useState<Modo>('texto');
  const [aviso, setAviso] = useState(datos.aviso);
  const [saliendo, setSaliendo] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const marco = useRef<HTMLDivElement>(null);
  const cortado = useRef('');
  /** Se están cortando líneas seguidas: se juntan, como en nano. */
  const cortando = useRef(false);
  const cambios = texto !== guardado;

  useEffect(() => {
    area.current?.setSelectionRange(0, 0);
  }, []);
  useEffect(() => {
    if (modo === 'texto') area.current?.focus();
    else if (modo === 'nombre') campo.current?.focus();
    else marco.current?.focus();
  }, [modo]);

  const cursorEn = (n: number) =>
    requestAnimationFrame(() => {
      area.current?.setSelectionRange(n, n);
      area.current?.focus();
    });

  const pedirNombre = (alSalir: boolean) => {
    setSaliendo(alSalir);
    setEscrito(nombre);
    setModo('nombre');
  };

  const guardar = () => {
    setModo('texto');
    if (!escrito.trim()) return setAviso('Cancelado');
    // nano termina siempre el fichero con un salto de línea.
    const t = texto && !texto.endsWith('\n') ? `${texto}\n` : texto;
    const error = datos.guardar(t, escrito === datos.nombre ? undefined : escrito);
    if (error) return setAviso(error);
    if (saliendo) return alCerrar();
    const n = t.split('\n').length - (t.endsWith('\n') || t === '' ? 1 : 0);
    setTexto(t);
    setGuardado(t);
    setNombre(escrito);
    setAviso(n === 1 ? '1 línea escrita' : `${n} líneas escritas`);
  };

  const ubicacion = () => {
    const i = area.current?.selectionStart ?? 0;
    const antes = texto.slice(0, i).split('\n');
    const lineas = texto.split('\n');
    const col = antes[antes.length - 1].length + 1;
    const largo = lineas[antes.length - 1].length + 1;
    const por = (a: number, b: number) => Math.floor((a * 100) / Math.max(1, b));
    setAviso(`línea ${antes.length}/${lineas.length} (${por(antes.length, lineas.length)}%), col ${col}/${largo} (${por(col, largo)}%), carácter ${i}/${texto.length} (${por(i, texto.length)}%)`);
  };

  const pulsar = (t: Tecla) => {
    const seguia = cortando.current;
    cortando.current = false;
    if (t === 'c') {
      if (modo === 'texto') return ubicacion();
      setModo('texto');
      return setAviso('Cancelado');
    }
    if (modo === 'nombre') return t === 'intro' ? guardar() : undefined;
    if (modo === 'salir') return t === 's' ? pedirNombre(true) : t === 'n' ? alCerrar() : undefined;
    const i = area.current?.selectionStart ?? 0;
    switch (t) {
      case 'g':
        return setAviso(AYUDA);
      case 'o':
        return pedirNombre(false);
      case 'x':
        return cambios ? setModo('salir') : alCerrar();
      case 'k': {
        const desde = texto.lastIndexOf('\n', i - 1) + 1;
        const fin = texto.indexOf('\n', i);
        const hasta = fin < 0 ? texto.length : fin + 1;
        if (desde === hasta) return;
        cortado.current = (seguia ? cortado.current : '') + texto.slice(desde, hasta);
        cortando.current = true;
        setTexto(texto.slice(0, desde) + texto.slice(hasta));
        return cursorEn(desde);
      }
      case 'u':
        if (!cortado.current) return setAviso('No hay nada que pegar');
        setTexto(texto.slice(0, i) + cortado.current + texto.slice(i));
        return cursorEn(i + cortado.current.length);
    }
  };

  const teclas = (e: React.KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (e.ctrlKey && !e.altKey) {
      // Que el navegador no abra, guarde ni busque nada por su cuenta.
      if ('gokucxs'.includes(k) && k.length === 1) {
        e.preventDefault();
        if (k !== 's') pulsar(k as Tecla);
        else if (modo === 'texto') pedirNombre(false);
      }
      return;
    }
    if (modo === 'salir') {
      e.preventDefault();
      if (k === 's' || k === 'y') pulsar('s');
      else if (k === 'n') pulsar('n');
    } else if (modo === 'nombre') {
      if (e.key === 'Enter') {
        e.preventDefault();
        pulsar('intro');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart: a, selectionEnd: b } = area.current!;
      setTexto(`${texto.slice(0, a)}\t${texto.slice(b)}`);
      cursorEn(a + 1);
    }
  };

  return (
    <div className="nano" role="dialog" aria-modal="true" aria-label={`GNU nano: ${nombre || 'fichero nuevo'}`} ref={marco} tabIndex={-1} onKeyDown={teclas}>
      <div className="nano__titulo">
        <span>GNU nano 7.2</span>
        <span>{nombre || 'Nuevo búfer'}</span>
        <span>{cambios ? '*' : ''}</span>
      </div>
      <textarea
        ref={area}
        className="nano__texto"
        value={texto}
        spellCheck={false}
        wrap="off"
        readOnly={modo !== 'texto'}
        onChange={(e) => {
          cortando.current = false;
          setTexto(e.target.value);
          setAviso('');
        }}
        aria-label="Contenido del fichero"
      />
      <div className="nano__aviso" role="status">
        {modo === 'texto' && aviso && <span className="nano__inverso">[ {aviso} ]</span>}
        {modo === 'salir' && <span className="nano__pregunta">¿Guardar el búfer modificado?</span>}
        {modo === 'nombre' && (
          <label className="nano__pregunta">
            Nombre del archivo a escribir: <input ref={campo} value={escrito} onChange={(e) => setEscrito(e.target.value)} spellCheck={false} autoComplete="off" />
          </label>
        )}
      </div>
      <div className="nano__barra">
        {BARRA[modo].map(([t, signo, que]) => (
          <button key={t} type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => pulsar(t)}>
            <span className="nano__inverso">{signo}</span> {que}
          </button>
        ))}
      </div>
    </div>
  );
}
