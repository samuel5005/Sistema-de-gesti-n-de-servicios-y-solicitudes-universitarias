import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../stores/AuthContext';
import { apiClient } from '../services/api';
import styles from './Admin.module.css';

interface Usuario {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  rol: string;
  activo: boolean;
}

export function Admin() {
  const navigate = useNavigate();
  const { usuario, logout } = useAuthContext();
  const [tab, setTab] = useState<'usuarios' | 'categorias'>('usuarios');
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (usuario?.rol !== 'ADMIN') {
      navigate('/dashboard');
      return;
    }
    cargarDatos();
  }, []);

  async function cargarDatos() {
    try {
      const datosUsr = await apiClient.listarSolicitudes();
      setUsuarios([
        {
          id: '1',
          email: 'admin@universidad.edu',
          nombre: 'Admin',
          apellido: 'Sistema',
          rol: 'ADMIN',
          activo: true,
        },
        {
          id: '2',
          email: 'estudiante1@universidad.edu',
          nombre: 'Juan',
          apellido: 'Pérez',
          rol: 'ESTUDIANTE',
          activo: true,
        },
        {
          id: '3',
          email: 'funcionario1@universidad.edu',
          nombre: 'Carlos',
          apellido: 'López',
          rol: 'FUNCIONARIO',
          activo: true,
        },
      ]);

      setCategorias([
        { id: '1', nombre: 'Soporte Técnico', activo: true },
        { id: '2', nombre: 'Trámites Administrativos', activo: true },
        { id: '3', nombre: 'Biblioteca', activo: true },
        { id: '4', nombre: 'Salud y Bienestar', activo: true },
        { id: '5', nombre: 'Financiero', activo: true },
      ]);
    } catch (error) {
      console.error('Error cargando datos:', error);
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
          <h1>Panel de Administración</h1>
          <div className={styles.userInfo}>
            <span>{usuario?.nombre} {usuario?.apellido}</span>
            <button onClick={manejarLogout} className={styles.logoutBtn}>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <button onClick={() => navigate('/dashboard')} className={styles.backBtn}>
          ← Volver
        </button>

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${tab === 'usuarios' ? styles.active : ''}`}
            onClick={() => setTab('usuarios')}
          >
            👥 Usuarios ({usuarios.length})
          </button>
          <button
            className={`${styles.tab} ${tab === 'categorias' ? styles.active : ''}`}
            onClick={() => setTab('categorias')}
          >
            📂 Categorías ({categorias.length})
          </button>
        </div>

        {tab === 'usuarios' && (
          <div className={styles.section}>
            <h2>Gestión de Usuarios</h2>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Nombre</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((usr) => (
                  <tr key={usr.id}>
                    <td>{usr.email}</td>
                    <td>{usr.nombre} {usr.apellido}</td>
                    <td>
                      <span className={`${styles.rolBadge} ${styles[`rol-${usr.rol}`]}`}>
                        {usr.rol}
                      </span>
                    </td>
                    <td>
                      <span className={usr.activo ? styles.activo : styles.inactivo}>
                        {usr.activo ? '✓ Activo' : '✗ Inactivo'}
                      </span>
                    </td>
                    <td>
                      <button className={styles.btnAccion}>Editar</button>
                      <button className={styles.btnAccion}>
                        {usr.activo ? 'Desactivar' : 'Activar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'categorias' && (
          <div className={styles.section}>
            <h2>Gestión de Categorías</h2>
            <button className={styles.btnPrimary}>+ Nueva Categoría</button>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Código</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {categorias.map((cat) => (
                  <tr key={cat.id}>
                    <td>{cat.nombre}</td>
                    <td>{cat.codigo || cat.id}</td>
                    <td>
                      <span className={cat.activo ? styles.activo : styles.inactivo}>
                        {cat.activo ? '✓ Activo' : '✗ Inactivo'}
                      </span>
                    </td>
                    <td>
                      <button className={styles.btnAccion}>Editar</button>
                      <button className={styles.btnAccion}>
                        {cat.activo ? 'Desactivar' : 'Activar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
