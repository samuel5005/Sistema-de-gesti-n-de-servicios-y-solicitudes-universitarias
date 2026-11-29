import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../stores/AuthContext';
import { apiClient } from '../services/api';
import { Marca } from '../components/Marca';
import styles from './Dashboard.module.css';

interface Notificacion {
  id: string;
  titulo: string;
  contenido: string;
  leida: boolean;
  solicitudId?: string | null;
  createdAt: string;
}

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
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [verNotificaciones, setVerNotificaciones] = useState(false);

  useEffect(() => {
    if (!usuario) {
      navigate('/login');
      return;
    }

    cargarSolicitudes();
    cargarNotificaciones();
  }, [usuario, navigate]);

  async function cargarNotificaciones() {
    try {
      const datos = await apiClient.listarNotificaciones();
      setNotificaciones(datos.notificaciones || []);
      setNoLeidas(datos.noLeidas || 0);
    } catch (error) {
      console.error('Error cargando notificaciones:', error);
    }
  }

  async function abrirNotificacion(n: Notificacion) {
    if (!n.leida) {
      await apiClient.marcarNotificacionLeida(n.id).catch(() => undefined);
    }
    if (n.solicitudId) navigate(`/solicitud/${n.solicitudId}`);
    else cargarNotificaciones();
  }

  async function marcarTodas() {
    await apiClient.marcarTodasLeidas().catch(() => undefined);
    cargarNotificaciones();
  }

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
          <Marca titulo="Solicitudes" />
          <div className={styles.userInfo}>
            <button
              className={styles.logoutBtn}
              onClick={() => setVerNotificaciones(!verNotificaciones)}
              aria-expanded={verNotificaciones}
            >
              Notificaciones{noLeidas > 0 ? ` (${noLeidas})` : ''}
            </button>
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
        {verNotificaciones && (
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>Notificaciones</h2>
              {noLeidas > 0 && (
                <button onClick={marcarTodas} className={styles.viewBtn}>
                  Marcar todas como leídas
                </button>
              )}
            </div>
            {notificaciones.length === 0 ? (
              <p className={styles.empty}>No tienes notificaciones</p>
            ) : (
              <ul className={styles.notificaciones}>
                {notificaciones.map((n) => (
                  <li key={n.id} className={n.leida ? styles.leida : styles.noLeida}>
                    <button onClick={() => abrirNotificacion(n)}>
                      <strong>{n.titulo}</strong>
                      <span>{n.contenido}</span>
                      <small>{new Date(n.createdAt).toLocaleString()}</small>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Botones de acceso rápido */}
        <div className={styles.accionesRapidas}>
          {(usuario?.rol === 'SUPERVISOR' || usuario?.rol === 'ADMIN') && (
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
              <option value="REABIERTA">Reabierta</option>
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
                    {usuario?.rol !== 'ESTUDIANTE' && <th>Solicitante</th>}
                    {usuario?.rol !== 'FUNCIONARIO' && <th>Responsable</th>}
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
                      {usuario?.rol !== 'ESTUDIANTE' && (
                        <td>
                          {s.solicitante?.nombre} {s.solicitante?.apellido}
                        </td>
                      )}
                      {usuario?.rol !== 'FUNCIONARIO' && (
                        <td>
                          {s.responsable ? `${s.responsable.nombre} ${s.responsable.apellido}` : 'Sin asignar'}
                        </td>
                      )}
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
