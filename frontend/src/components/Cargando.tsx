import styles from './Cargando.module.css';

/** Indicador de carga a pantalla completa, en el mismo tema claro del sistema. */
export function Cargando({ texto = 'Cargando...' }: { texto?: string }) {
  return (
    <div className={styles.pantalla} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <p>{texto}</p>
    </div>
  );
}
