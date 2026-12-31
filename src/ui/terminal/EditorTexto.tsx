// Ventana del editor de texto, encima del terminal. Provisional: en clase se usa nano, y sus teclas y su
// aspecto llegan con el motor.

import { useEffect, useRef, useState } from 'react';
import type { Editor } from '../../engine';
import './EditorTexto.css';

export type DatosEditor = Parameters<Editor['abrir']>[0];

export function EditorTexto({ datos, alCerrar }: { datos: DatosEditor; alCerrar: () => void }) {
  const [texto, setTexto] = useState(datos.contenido);
  const [guardado, setGuardado] = useState(datos.contenido);
  const [error, setError] = useState<string | null>(null);
  const [preguntaCerrar, setPreguntaCerrar] = useState(false);
  const [posicion, setPosicion] = useState({ linea: 1, columna: 1 });
  const area = useRef<HTMLTextAreaElement>(null);
  const cambios = texto !== guardado;

  useEffect(() => {
    area.current?.focus();
    area.current?.setSelectionRange(0, 0);
  }, []);

  const guardar = (): boolean => {
    if (datos.guardar(texto) === 'ACCESO_DENEGADO') {
      setError(`No se puede guardar ${datos.nombre}: acceso denegado.`);
      return false;
    }
    setError(null);
    setGuardado(texto);
    return true;
  };

  const cerrar = () => {
    if (cambios) setPreguntaCerrar(true);
    else alCerrar();
  };

  const actualizarPosicion = () => {
    const t = area.current;
    if (!t) return;
    const antes = t.value.slice(0, t.selectionStart);
    const lineas = antes.split('\n');
    setPosicion({ linea: lineas.length, columna: lineas[lineas.length - 1].length + 1 });
  };

  const teclas = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      guardar();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cerrar();
    } else if (e.key === 'Tab') {
      // Tab inserta una tabulación.
      e.preventDefault();
      const t = e.currentTarget;
      const { selectionStart: a, selectionEnd: b } = t;
      setTexto(texto.slice(0, a) + '\t' + texto.slice(b));
      requestAnimationFrame(() => t.setSelectionRange(a + 1, a + 1));
    }
  };

  return (
    <div className="editor-texto__fondo">
      <div className="editor-texto" role="dialog" aria-modal="true" aria-label={`${datos.nombre}: editor de texto`}>
        <div className="editor-texto__titulo">
          {cambios ? '*' : ''}
          {datos.nombre}: editor de texto
        </div>
        <textarea
          ref={area}
          className="editor-texto__texto"
          value={texto}
          spellCheck={false}
          wrap="off"
          onChange={(e) => {
            setTexto(e.target.value);
            actualizarPosicion();
          }}
          onKeyDown={teclas}
          onKeyUp={actualizarPosicion}
          onClick={actualizarPosicion}
          aria-label="Contenido del fichero"
        />
        {error && (
          <p className="editor-texto__error" role="alert">
            {error}
          </p>
        )}
        <div className="editor-texto__barra">
          <span>
            Línea {posicion.linea}, columna {posicion.columna}
          </span>
          <span className="editor-texto__ayuda">Ctrl+S guarda · Esc cierra</span>
          <button type="button" onClick={guardar}>
            Guardar
          </button>
          <button type="button" onClick={cerrar}>
            Cerrar
          </button>
        </div>
        {preguntaCerrar && (
          <div className="editor-texto__pregunta" role="alertdialog" aria-label="Cambios sin guardar">
            <p>¿Quieres guardar los cambios en {datos.nombre}?</p>
            <div>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setPreguntaCerrar(false);
                  if (guardar()) alCerrar();
                }}
              >
                Guardar
              </button>
              <button type="button" onClick={alCerrar}>
                No guardar
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreguntaCerrar(false);
                  area.current?.focus();
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
