import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../stores/AuthContext';
import { apiClient } from '../services/api';
import styles from './DetalleSolicitud.module.css';

interface Solicitud {
  id: string;
  codigo: string;
  estado: string;
  prioridad: string;
  descripcion: string;
  solucion?: string;
  fechaRegistrada: string;
  solicitante: { nombre: string; apellido: string };
  responsable?: { nombre: string; apellido: string };
  categoria: { nombre: string };
  historialesCambios: any[];
  observaciones: any[];
}

export function DetalleSolicitud() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { usuario, logout } = useAuthContext();

  const [solicitud, setSolicitud] = useState<Solicitud | null>(null);
  const [cargando, setCargando] = useState(true);
  const [nuevoEstado, setNuevoEstado] = useState('');
  const [motivo, setMotivo] = useState('');
  const [observacion, setObservacion] = useState('');
  const [solucion, setSolucion] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      cargarSolicitud();
    }
  }, [id]);

  async function cargarSolicitud() {
    try {
      const datos = await apiClient.obtenerSolicitud(id!);
      setSolicitud(datos);
      setNuevoEstado(datos.estado);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando solicitud');
    } finally {
      setCargando(false);
    }
  }

  async function manejarActualizarEstado() {
    if (!nuevoEstado || !motivo.trim()) {
      setError('Debes seleccionar estado y escribir un motivo');
      return;
    }

    try {
      await apiClient.actualizarEstado(id!, nuevoEstado, motivo);
      setMotivo('');
      await cargarSolicitud();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error actualizando estado');
    }
  }

  async function manejarRegistrarSolucion() {
    if (!solucion.trim()) {
      setError('La solución no puede estar vacía');
      return;
    }

    try {
      await apiClient.registrarSolucion(id!, solucion);
      setSolucion('');
      await cargarSolicitud();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error registrando solución');
    }
  }

  function manejarLogout() {
    logout();
    navigate('/login');
  }

  if (cargando) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando...</div>;
  }

  if (!solicitud) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Solicitud no encontrada</div>;
  }

  const puedeActualizar = usuario?.rol === 'FUNCIONARIO' && solicitud.responsable?.nombre === usuario.nombre;
  const puedeEditar = usuario?.rol === 'ADMIN' || puedeActualizar;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1>Solicitud {solicitud.codigo}</h1>
          <div className={styles.userInfo}>
            <span>{usuario?.nombre} {usuario?.apellido}</span>
            <button onClick={manejarLogout} className={styles.logoutBtn}>Cerrar Sesión</button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <button onClick={() => navigate('/dashboard')} className={styles.backBtn}>← Volver</button>

        <div className={styles.grid}>
          {/* Panel Principal */}
          <div className={styles.panelPrincipal}>
            <div className={styles.card}>
              <h2>Información de la Solicitud</h2>
              {error && <div className={styles.error}>{error}</div>}

              <div className={styles.info}>
                <div>
                  <strong>Estado:</strong>
                  <span className={`${styles.badge} ${styles[`badge-${solicitud.estado}`]}`}>
                    {solicitud.estado}
                  </span>
                </div>
                <div>
                  <strong>Prioridad:</strong>
                  <span>{solicitud.prioridad}</span>
                </div>
                <div>
                  <strong>Categoría:</strong>
                  <span>{solicitud.categoria.nombre}</span>
                </div>
                <div>
                  <strong>Solicitante:</strong>
                  <span>{solicitud.solicitante.nombre} {solicitud.solicitante.apellido}</span>
                </div>
                <div>
                  <strong>Responsable:</strong>
                  <span>{solicitud.responsable ? `${solicitud.responsable.nombre} ${solicitud.responsable.apellido}` : 'No asignado'}</span>
                </div>
                <div>
                  <strong>Fecha:</strong>
                  <span>{new Date(solicitud.fechaRegistrada).toLocaleDateString()}</span>
                </div>
              </div>

              <div className={styles.descripcion}>
                <h3>Descripción</h3>
                <p>{solicitud.descripcion}</p>
              </div>

              {solicitud.solucion && (
                <div className={styles.solucion}>
                  <h3>Solución Registrada</h3>
                  <p>{solicitud.solucion}</p>
                </div>
              )}
            </div>
          </div>

          {/* Panel de Acciones */}
          <div className={styles.panelAcciones}>
            {puedeEditar && solicitud.estado !== 'CERRADA' && (
              <div className={styles.card}>
                <h3>Actualizar Estado</h3>
                <select
                  value={nuevoEstado}
                  onChange={(e) => setNuevoEstado(e.target.value)}
                >
                  <option value="REGISTRADA">Registrada</option>
                  <option value="ASIGNADA">Asignada</option>
                  <option value="EN_PROCESO">En Proceso</option>
                  <option value="RESUELTA">Resuelta</option>
                  <option value="CERRADA">Cerrada</option>
                  <option value="RECHAZADA">Rechazada</option>
                </select>
                <textarea
                  placeholder="Motivo del cambio"
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                />
                <button onClick={manejarActualizarEstado} className={styles.btn}>
                  Actualizar Estado
                </button>
              </div>
            )}

            {puedeActualizar && solicitud.estado !== 'CERRADA' && !solicitud.solucion && (
              <div className={styles.card}>
                <h3>Registrar Solución</h3>
                <textarea
                  placeholder="Describe la solución aplicada"
                  value={solucion}
                  onChange={(e) => setSolucion(e.target.value)}
                  rows={4}
                />
                <button onClick={manejarRegistrarSolucion} className={styles.btn}>
                  Registrar Solución
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Historial */}
        <div className={styles.card}>
          <h3>Historial de Cambios</h3>
          {solicitud.historialesCambios.length === 0 ? (
            <p>Sin cambios registrados</p>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Usuario</th>
                  <th>Cambio</th>
                  <th>Motivo</th>
                </tr>
              </thead>
              <tbody>
                {solicitud.historialesCambios.map((cambio) => (
                  <tr key={cambio.id}>
                    <td>{new Date(cambio.createdAt).toLocaleDateString()}</td>
                    <td>{cambio.usuario?.nombre}</td>
                    <td>{cambio.tipoCambio}</td>
                    <td>{cambio.motivo || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
