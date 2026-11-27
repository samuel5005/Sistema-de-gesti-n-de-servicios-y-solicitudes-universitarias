import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../stores/AuthContext';
import { apiClient } from '../services/api';
import styles from './NuevaSolicitud.module.css';

export function NuevaSolicitud() {
  const navigate = useNavigate();
  const { usuario, logout } = useAuthContext();
  const [formData, setFormData] = useState({
    categoriaId: '',
    descripcion: '',
    prioridad: 'MEDIA',
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const categorias = [
    { id: '1', nombre: 'Soporte Técnico' },
    { id: '2', nombre: 'Trámites Administrativos' },
    { id: '3', nombre: 'Biblioteca' },
    { id: '4', nombre: 'Salud y Bienestar' },
    { id: '5', nombre: 'Financiero' },
  ];

  function manejarCambio(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function manejarSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!formData.categoriaId) {
      setError('Debes seleccionar una categoría');
      return;
    }

    if (formData.descripcion.length < 10) {
      setError('La descripción debe tener al menos 10 caracteres');
      return;
    }

    setCargando(true);

    try {
      const resultado = await apiClient.crearSolicitud(
        formData.categoriaId,
        formData.descripcion,
        formData.prioridad
      );

      navigate(`/solicitud/${resultado.solicitud.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error creando solicitud');
    } finally {
      setCargando(false);
    }
  }

  function manejarLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1>Nueva Solicitud</h1>
          <div className={styles.userInfo}>
            <span>
              {usuario?.nombre} {usuario?.apellido}
            </span>
            <button onClick={manejarLogout} className={styles.logoutBtn}>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.section}>
          <button onClick={() => navigate('/dashboard')} className={styles.backBtn}>
            ← Volver al Dashboard
          </button>

          <div className={styles.formCard}>
            <h2>Crear Nueva Solicitud</h2>

            {error && <div className={styles.error}>{error}</div>}

            <form onSubmit={manejarSubmit}>
              <div className={styles.formGroup}>
                <label htmlFor="categoriaId">Categoría *</label>
                <select
                  id="categoriaId"
                  name="categoriaId"
                  value={formData.categoriaId}
                  onChange={manejarCambio}
                  required
                >
                  <option value="">-- Selecciona una categoría --</option>
                  {categorias.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="descripcion">Descripción *</label>
                <textarea
                  id="descripcion"
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={manejarCambio}
                  placeholder="Describe detalladamente tu solicitud (mínimo 10 caracteres)"
                  rows={6}
                  required
                />
                <small>{formData.descripcion.length}/500 caracteres</small>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="prioridad">Prioridad</label>
                <select
                  id="prioridad"
                  name="prioridad"
                  value={formData.prioridad}
                  onChange={manejarCambio}
                >
                  <option value="BAJA">Baja</option>
                  <option value="MEDIA">Media</option>
                  <option value="ALTA">Alta</option>
                  <option value="URGENTE">Urgente</option>
                </select>
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className={styles.cancelBtn}
                  disabled={cargando}
                >
                  Cancelar
                </button>
                <button type="submit" className={styles.submitBtn} disabled={cargando}>
                  {cargando ? 'Creando solicitud...' : 'Crear Solicitud'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
