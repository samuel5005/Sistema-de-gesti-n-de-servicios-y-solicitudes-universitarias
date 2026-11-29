import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthContext } from '../stores/AuthContext';
import styles from './Auth.module.css';

export function Login() {
  const [email, setEmail] = useState('');
  const [contraseña, setContraseña] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const { login } = useAuthContext();
  const navigate = useNavigate();

  async function manejarSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      await login(email, contraseña);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error en login');
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <img src="/logo-cul.png" alt="Corporación Universitaria Latinoamericana (CUL)" className={styles.logo} />
        <h1>Sistema de Gestión de Solicitudes</h1>
        <p className={styles.subtitle}>Inicia sesión para continuar</p>

        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={manejarSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="email">Correo Electrónico</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="contraseña">Contraseña</label>
            <input
              id="contraseña"
              type="password"
              value={contraseña}
              onChange={(e) => setContraseña(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" disabled={cargando} className={styles.button}>
            {cargando ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>

        <p className={styles.footer}>
          ¿No tienes cuenta? <Link to="/registrar">Regístrate aquí</Link>
        </p>
      </div>
    </div>
  );
}
