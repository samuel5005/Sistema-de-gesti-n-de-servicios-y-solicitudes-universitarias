import styles from './Marca.module.css';

/** Logo institucional + título de la pantalla, usado en todos los encabezados. */
export function Marca({ titulo }: { titulo: string }) {
  return (
    <div className={styles.marca}>
      <img src="/logo-cul.png" alt="Corporación Universitaria Latinoamericana (CUL)" className={styles.logo} />
      <div className={styles.textos}>
        <span className={styles.sistema}>Gestión de solicitudes</span>
        <h1>{titulo}</h1>
      </div>
    </div>
  );
}
