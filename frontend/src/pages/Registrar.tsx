import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthContext } from '../stores/AuthContext';
import styles from './Auth.module.css';

export function Registrar() {
  const [formData, setFormData] = useState({
    email: '',
    nombre: '',
    apellido: '',
    contraseña: '',
    confirmarContraseña: '',
  });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const { registrar } = useAuthContext();
  const navigate = useNavigate();

  function manejarCambio(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function manejarSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    // Validaciones
    if (!formData.email || !formData.nombre || !formData.apellido || !formData.contraseña) {
      setError('Todos los campos son obligatorios');
      return;
    }

    if (formData.contraseña !== formData.confirmarContraseña) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (formData.contraseña.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    setCargando(true);

    try {
      await registrar(
        formData.email,
        formData.nombre,
        formData.apellido,
        formData.contraseña
      );
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error en registro');
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <img src="/logo-cul.png" alt="Corporación Universitaria Latinoamericana (CUL)" className={styles.logo} />
        <h1>Crear Cuenta</h1>
        <p className={styles.subtitle}>Únete a nuestro sistema</p>

        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={manejarSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="email">Correo Electrónico</label>
            <input
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={manejarCambio}
              placeholder="tu@email.com"
              required
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="nombre">Nombre</label>
              <input
                id="nombre"
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={manejarCambio}
                placeholder="Juan"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="apellido">Apellido</label>
              <input
                id="apellido"
                type="text"
                name="apellido"
                value={formData.apellido}
                onChange={manejarCambio}
                placeholder="Pérez"
                required
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="contraseña">Contraseña</label>
            <input
              id="contraseña"
              type="password"
              name="contraseña"
              value={formData.contraseña}
              onChange={manejarCambio}
              placeholder="••••••••"
              required
            />
            <small>Mínimo 8 caracteres, con mayúscula, número y carácter especial</small>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="confirmarContraseña">Confirmar Contraseña</label>
            <input
              id="confirmarContraseña"
              type="password"
              name="confirmarContraseña"
              value={formData.confirmarContraseña}
              onChange={manejarCambio}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" disabled={cargando} className={styles.button}>
            {cargando ? 'Registrando...' : 'Crear Cuenta'}
          </button>
        </form>

        <p className={styles.footer}>
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>
        </p>
      </div>
    </div>
  );
}
