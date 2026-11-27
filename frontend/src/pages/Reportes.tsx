import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../stores/AuthContext';
import { apiClient } from '../services/api';
import styles from './Reportes.module.css';

export function Reportes() {
  const navigate = useNavigate();
  const { usuario, logout } = useAuthContext();
  const [solicitudes, setSolicitudes] = useState<any[]>([]);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarSolicitudes();
  }, []);

  async function cargarSolicitudes() {
    try {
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

  const solicitudosFiltradas = filtroEstado
    ? solicitudes.filter((s) => s.estado === filtroEstado)
    : solicitudes;

  const estadísticas = {
    total: solicitudes.length,
    registrada: solicitudes.filter((s) => s.estado === 'REGISTRADA').length,
    asignada: solicitudes.filter((s) => s.estado === 'ASIGNADA').length,
    enProceso: solicitudes.filter((s) => s.estado === 'EN_PROCESO').length,
    resuelta: solicitudes.filter((s) => s.estado === 'RESUELTA').length,
    cerrada: solicitudes.filter((s) => s.estado === 'CERRADA').length,
  };

  const porPrioridad = {
    baja: solicitudes.filter((s) => s.prioridad === 'BAJA').length,
    media: solicitudes.filter((s) => s.prioridad === 'MEDIA').length,
    alta: solicitudes.filter((s) => s.prioridad === 'ALTA').length,
    urgente: solicitudes.filter((s) => s.prioridad === 'URGENTE').length,
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1>Reportes y Estadísticas</h1>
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

        {/* Tarjetas de estadísticas */}
        <div className={styles.estadísticas}>
          <div className={styles.tarjeta}>
            <h3>Total de Solicitudes</h3>
            <p className={styles.numero}>{estadísticas.total}</p>
          </div>
          <div className={styles.tarjeta}>
            <h3>Registradas</h3>
            <p className={styles.numero}>{estadísticas.registrada}</p>
          </div>
          <div className={styles.tarjeta}>
            <h3>En Proceso</h3>
            <p className={styles.numero}>{estadísticas.enProceso}</p>
          </div>
          <div className={styles.tarjeta}>
            <h3>Resueltas</h3>
            <p className={styles.numero}>{estadísticas.resuelta}</p>
          </div>
          <div className={styles.tarjeta}>
            <h3>Cerradas</h3>
            <p className={styles.numero}>{estadísticas.cerrada}</p>
          </div>
        </div>

        {/* Prioridades */}
        <div className={styles.section}>
          <h2>Por Prioridad</h2>
          <div className={styles.barras}>
            <div className={styles.barra}>
              <span>Baja</span>
              <div className={styles.progress}>
                <div
                  className={styles.fill}
                  style={{
                    width: `${estadísticas.total ? (porPrioridad.baja / estadísticas.total) * 100 : 0}%`,
                  }}
                ></div>
              </div>
              <span>{porPrioridad.baja}</span>
            </div>
            <div className={styles.barra}>
              <span>Media</span>
              <div className={styles.progress}>
                <div
                  className={styles.fill}
                  style={{
                    width: `${estadísticas.total ? (porPrioridad.media / estadísticas.total) * 100 : 0}%`,
                  }}
                ></div>
              </div>
              <span>{porPrioridad.media}</span>
            </div>
            <div className={styles.barra}>
              <span>Alta</span>
              <div className={styles.progress}>
                <div
                  className={styles.fill}
                  style={{
                    width: `${estadísticas.total ? (porPrioridad.alta / estadísticas.total) * 100 : 0}%`,
                  }}
                ></div>
              </div>
              <span>{porPrioridad.alta}</span>
            </div>
            <div className={styles.barra}>
              <span>Urgente</span>
              <div className={styles.progress}>
                <div
                  className={styles.fill}
                  style={{
                    width: `${estadísticas.total ? (porPrioridad.urgente / estadísticas.total) * 100 : 0}%`,
                  }}
                ></div>
              </div>
              <span>{porPrioridad.urgente}</span>
            </div>
          </div>
        </div>

        {/* Tabla de solicitudes */}
        <div className={styles.section}>
          <h2>Detalle de Solicitudes</h2>
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
            <option value="">Todos los estados</option>
            <option value="REGISTRADA">Registrada</option>
            <option value="ASIGNADA">Asignada</option>
            <option value="EN_PROCESO">En Proceso</option>
            <option value="RESUELTA">Resuelta</option>
            <option value="CERRADA">Cerrada</option>
          </select>

          <div className={styles.table}>
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Estado</th>
                  <th>Prioridad</th>
                  <th>Solicitante</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {solicitudosFiltradas.map((s) => (
                  <tr key={s.id}>
                    <td>{s.codigo}</td>
                    <td>
                      <span className={`${styles.badge} ${styles[`badge-${s.estado}`]}`}>
                        {s.estado}
                      </span>
                    </td>
                    <td>{s.prioridad}</td>
                    <td>{s.solicitante?.nombre}</td>
                    <td>{new Date(s.fechaRegistrada).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
