import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../stores/AuthContext';
import { apiClient } from '../services/api';
import styles from './Dashboard.module.css';

interface Solicitud {
  id: string;
  codigo: string;
  estado: string;
  prioridad: string;
  fechaRegistrada: string;
  solicitante?: { nombre: string; apellido: string };
  responsable?: { nombre: string; apellido: string };
  categoria: { nombre: string };
}

export function Dashboard() {
  const { usuario, logout } = useAuthContext();
  const navigate = useNavigate();
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState('todas');

  useEffect(() => {
    if (!usuario) {
      navigate('/login');
      return;
    }

    cargarSolicitudes();
  }, [usuario, navigate]);

  async function cargarSolicitudes() {
    try {
      setCargando(true);
      const datos = await apiClient.listarSolicitudes();
      setSolicitudes(datos.solicitudes || []);
    } catch (error) {
      console.error('Error cargando solicitudes:', error);
    } finally {
      setCargando(false);
    }
  }

  function manejarLogout() {
    logout();
    navigate('/login');
  }

  function manejarNuevaSolicitud() {
    navigate('/solicitud/nueva');
  }

  const solicitudosFiltradas = solicitudes.filter((s) => {
    if (filtro === 'todas') return true;
    return s.estado.toUpperCase() === filtro.toUpperCase();
  });

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1>Sistema de Solicitudes</h1>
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
        {/* Botones de acceso rápido */}
        <div className={styles.accionesRapidas}>
          {usuario?.rol === 'SUPERVISOR' && (
            <button onClick={() => navigate('/reportes')} className={styles.btnRapido}>
              📊 Reportes
            </button>
          )}
          {usuario?.rol === 'ADMIN' && (
            <button onClick={() => navigate('/admin')} className={styles.btnRapido}>
              ⚙️ Administración
            </button>
          )}
        </div>

        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>{usuario?.rol === 'ESTUDIANTE' ? 'Mis Solicitudes' : 'Solicitudes'}</h2>
            {usuario?.rol === 'ESTUDIANTE' && (
              <button onClick={manejarNuevaSolicitud} className={styles.primaryBtn}>
                + Nueva Solicitud
              </button>
            )}
          </div>

          <div className={styles.filtros}>
            <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
              <option value="todas">Todos los estados</option>
              <option value="REGISTRADA">Registrada</option>
              <option value="ASIGNADA">Asignada</option>
              <option value="EN_PROCESO">En Proceso</option>
              <option value="RESUELTA">Resuelta</option>
              <option value="CERRADA">Cerrada</option>
              <option value="RECHAZADA">Rechazada</option>
            </select>
          </div>

          {cargando ? (
            <p className={styles.loading}>Cargando solicitudes...</p>
          ) : solicitudosFiltradas.length === 0 ? (
            <p className={styles.empty}>No hay solicitudes para mostrar</p>
          ) : (
            <div className={styles.table}>
              <table>
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Categoría</th>
                    <th>Estado</th>
                    <th>Prioridad</th>
                    <th>Fecha</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {solicitudosFiltradas.map((s) => (
                    <tr key={s.id}>
                      <td>{s.codigo}</td>
                      <td>{s.categoria.nombre}</td>
                      <td>
                        <span className={`${styles.badge} ${styles[`badge-${s.estado}`]}`}>
                          {s.estado}
                        </span>
                      </td>
                      <td>{s.prioridad}</td>
                      <td>{new Date(s.fechaRegistrada).toLocaleDateString()}</td>
                      <td>
                        <button
                          onClick={() => navigate(`/solicitud/${s.id}`)}
                          className={styles.viewBtn}
                        >
                          Ver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
