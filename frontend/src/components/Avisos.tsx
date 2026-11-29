import { createContext, useCallback, useContext, useRef, useState, ReactNode } from 'react';
import styles from './Avisos.module.css';

type TipoAviso = 'exito' | 'error';

interface Aviso {
  id: number;
  tipo: TipoAviso;
  mensaje: string;
}

interface ContextoAvisos {
  exito: (mensaje: string) => void;
  error: (mensaje: string) => void;
}

const Contexto = createContext<ContextoAvisos | undefined>(undefined);

// Los éxitos se cierran solos; los errores esperan a que el usuario los lea
const DURACION_EXITO_MS = 4000;

function IconoExito() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.15" />
      <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconoError() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.15" />
      <path d="M12 7.5v5.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="16.5" r="1.3" fill="currentColor" />
    </svg>
  );
}

export function ProveedorAvisos({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const siguienteId = useRef(1);

  const cerrar = useCallback((id: number) => {
    setAvisos((lista) => lista.filter((a) => a.id !== id));
  }, []);

  const mostrar = useCallback(
    (tipo: TipoAviso, mensaje: string) => {
      const id = siguienteId.current++;
      // Máximo 3 avisos a la vez para no tapar la pantalla
      setAvisos((lista) => [...lista.slice(-2), { id, tipo, mensaje }]);
      if (tipo === 'exito') setTimeout(() => cerrar(id), DURACION_EXITO_MS);
    },
    [cerrar]
  );

  const valor: ContextoAvisos = {
    exito: useCallback((m: string) => mostrar('exito', m), [mostrar]),
    error: useCallback((m: string) => mostrar('error', m), [mostrar]),
  };

  return (
    <Contexto.Provider value={valor}>
      {children}
      <div className={styles.contenedor}>
        {avisos.map((aviso) => (
          <div
            key={aviso.id}
            className={`${styles.aviso} ${styles[aviso.tipo]}`}
            role={aviso.tipo === 'error' ? 'alert' : 'status'}
            aria-live={aviso.tipo === 'error' ? 'assertive' : 'polite'}
          >
            <span className={styles.icono}>{aviso.tipo === 'exito' ? <IconoExito /> : <IconoError />}</span>
            <p className={styles.mensaje}>{aviso.mensaje}</p>
            <button className={styles.cerrar} onClick={() => cerrar(aviso.id)} aria-label="Cerrar aviso">
              ×
            </button>
            {aviso.tipo === 'exito' && <span className={styles.progreso} />}
          </div>
        ))}
      </div>
    </Contexto.Provider>
  );
}

export function useAvisos() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('useAvisos debe usarse dentro de ProveedorAvisos');
  return contexto;
}
