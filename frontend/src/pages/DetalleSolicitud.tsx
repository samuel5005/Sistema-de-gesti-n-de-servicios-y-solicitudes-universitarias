import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../stores/AuthContext';
import { apiClient, mensajeError } from '../services/api';
import { useAvisos } from '../components/Avisos';
import { Cargando } from '../components/Cargando';
import { Marca } from '../components/Marca';
import styles from './DetalleSolicitud.module.css';

interface Persona {
  id?: string;
  nombre: string;
  apellido: string;
}

interface Solicitud {
  id: string;
  codigo: string;
  estado: string;
  prioridad: string;
  descripcion: string;
  solucion?: string | null;
  fechaRegistrada: string;
  solicitante: Persona;
  responsable?: Persona | null;
  categoria: { nombre: string };
  historialesCambios: any[];
  observaciones: any[];
  acciones: {
    estadosPermitidos: string[];
    puedeAsignar: boolean;
    puedeRegistrarSolucion: boolean;
    puedeObservar: boolean;
  };
}

const NOMBRE_ESTADO: Record<string, string> = {
  REGISTRADA: 'Registrada',
  ASIGNADA: 'Asignada',
  EN_PROCESO: 'En proceso',
  RESUELTA: 'Resuelta',
  CERRADA: 'Cerrada',
  RECHAZADA: 'Rechazada',
  REABIERTA: 'Reabierta',
};

const NOMBRE_CAMBIO: Record<string, string> = {
  ESTADO: 'Cambio de estado',
  ASIGNACION: 'Asignación',
  SOLUCION: 'Solución',
  OBSERVACION: 'Observación',
};

export function DetalleSolicitud() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { usuario, logout } = useAuthContext();

  const [solicitud, setSolicitud] = useState<Solicitud | null>(null);
  const [funcionarios, setFuncionarios] = useState<Persona[]>([]);
  const [cargando, setCargando] = useState(true);
  const [nuevoEstado, setNuevoEstado] = useState('');
  const [motivo, setMotivo] = useState('');
  const [responsableId, setResponsableId] = useState('');
  const [motivoAsignacion, setMotivoAsignacion] = useState('');
  const [observacion, setObservacion] = useState('');
  const [solucion, setSolucion] = useState('');
  const [error, setError] = useState('');
  const avisos = useAvisos();
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (id) cargarSolicitud();
  }, [id]);

  async function cargarSolicitud() {
    try {
      const datos: Solicitud = await apiClient.obtenerSolicitud(id!);
      setSolicitud(datos);
      setNuevoEstado(datos.acciones.estadosPermitidos[0] || '');
      if (datos.acciones.puedeAsignar && funcionarios.length === 0) {
        setFuncionarios(await apiClient.listarUsuarios({ rol: 'FUNCIONARIO' }));
      }
    } catch (err) {
      setError(mensajeError(err, 'Error cargando solicitud'));
    } finally {
      setCargando(false);
    }
  }

  /** Ejecuta una acción, muestra el resultado y recarga la solicitud. */
  async function ejecutar(accion: () => Promise<unknown>, exito: string, limpiar: () => void) {
    setEnviando(true);
    try {
      await accion();
      limpiar();
      avisos.exito(exito);
      await cargarSolicitud();
    } catch (err) {
      avisos.error(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  }

  function manejarLogout() {
    logout();
    navigate('/login');
  }

  if (cargando) {
    return <Cargando texto="Cargando solicitud..." />;
  }

  if (!solicitud) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        {error || 'Solicitud no encontrada'}
        <div>
          <button onClick={() => navigate('/dashboard')} className={styles.backBtn}>
            Volver a solicitudes
          </button>
        </div>
      </div>
    );
  }

  const { acciones } = solicitud;
  const hayAcciones =
    acciones.estadosPermitidos.length > 0 || acciones.puedeAsignar || acciones.puedeRegistrarSolucion;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Marca titulo={`Solicitud ${solicitud.codigo}`} />
          <div className={styles.userInfo}>
            <span>
              {usuario?.nombre} {usuario?.apellido}
            </span>
            <button onClick={manejarLogout} className={styles.logoutBtn}>
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <button onClick={() => navigate('/dashboard')} className={styles.backBtn}>
          ← Volver
        </button>


        <div className={styles.grid}>
          <div className={styles.panelPrincipal}>
            <div className={styles.card}>
              <h2>Información de la solicitud</h2>
              <div className={styles.info}>
                <div>
                  <strong>Estado:</strong>
                  <span className={`${styles.badge} ${styles[`badge-${solicitud.estado}`]}`}>
                    {NOMBRE_ESTADO[solicitud.estado] || solicitud.estado}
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
                  <span>
                    {solicitud.solicitante.nombre} {solicitud.solicitante.apellido}
                  </span>
                </div>
                <div>
                  <strong>Responsable:</strong>
                  <span>
                    {solicitud.responsable
                      ? `${solicitud.responsable.nombre} ${solicitud.responsable.apellido}`
                      : 'Sin asignar'}
                  </span>
                </div>
                <div>
                  <strong>Fecha:</strong>
                  <span>{new Date(solicitud.fechaRegistrada).toLocaleString()}</span>
                </div>
              </div>

              <div className={styles.descripcion}>
                <h3>Descripción</h3>
                <p>{solicitud.descripcion}</p>
              </div>

              {solicitud.solucion && (
                <div className={styles.solucion}>
                  <h3>Solución registrada</h3>
                  <p>{solicitud.solucion}</p>
                </div>
              )}
            </div>

            <div className={styles.card}>
              <h3>Observaciones</h3>
              {solicitud.observaciones.length === 0 ? (
                <p>Todavía no hay observaciones.</p>
              ) : (
                <ul className={styles.observaciones}>
                  {solicitud.observaciones.map((o) => (
                    <li key={o.id}>
                      <p>{o.contenido}</p>
                      <small>
                        {o.usuario?.nombre} {o.usuario?.apellido} · {new Date(o.createdAt).toLocaleString()}
                      </small>
                    </li>
                  ))}
                </ul>
              )}
              {acciones.puedeObservar && (
                <>
                  <textarea
                    placeholder="Escribe una observación sobre el caso"
                    value={observacion}
                    onChange={(e) => setObservacion(e.target.value)}
                    rows={3}
                  />
                  <button
                    className={styles.btn}
                    disabled={enviando || !observacion.trim()}
                    onClick={() =>
                      ejecutar(
                        () => apiClient.agregarObservacion(solicitud.id, observacion),
                        'Observación agregada',
                        () => setObservacion('')
                      )
                    }
                  >
                    Agregar observación
                  </button>
                </>
              )}
            </div>
          </div>

          <div className={styles.panelAcciones}>
            {acciones.puedeAsignar && (
              <div className={styles.card}>
                <h3>{solicitud.responsable ? 'Reasignar responsable' : 'Asignar responsable'}</h3>
                <select value={responsableId} onChange={(e) => setResponsableId(e.target.value)}>
                  <option value="">Selecciona un funcionario</option>
                  {funcionarios.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.nombre} {f.apellido}
                    </option>
                  ))}
                </select>
                <textarea
                  placeholder={solicitud.responsable ? 'Motivo de la reasignación (obligatorio)' : 'Observación (opcional)'}
                  value={motivoAsignacion}
                  onChange={(e) => setMotivoAsignacion(e.target.value)}
                />
                <button
                  className={styles.btn}
                  disabled={enviando || !responsableId}
                  onClick={() =>
                    ejecutar(
                      () => apiClient.asignarResponsable(solicitud.id, responsableId, motivoAsignacion),
                      'Responsable asignado',
                      () => {
                        setResponsableId('');
                        setMotivoAsignacion('');
                      }
                    )
                  }
                >
                  Asignar
                </button>
              </div>
            )}

            {acciones.puedeRegistrarSolucion && (
              <div className={styles.card}>
                <h3>{solicitud.solucion ? 'Actualizar solución' : 'Registrar solución'}</h3>
                <textarea
                  placeholder="Describe la solución aplicada"
                  value={solucion}
                  onChange={(e) => setSolucion(e.target.value)}
                  rows={4}
                />
                <button
                  className={styles.btn}
                  disabled={enviando || !solucion.trim()}
                  onClick={() =>
                    ejecutar(
                      () => apiClient.registrarSolucion(solicitud.id, solucion),
                      'Solución registrada. Ya puedes marcar la solicitud como resuelta.',
                      () => setSolucion('')
                    )
                  }
                >
                  Guardar solución
                </button>
              </div>
            )}

            {acciones.estadosPermitidos.length > 0 && (
              <div className={styles.card}>
                <h3>Cambiar estado</h3>
                <select value={nuevoEstado} onChange={(e) => setNuevoEstado(e.target.value)}>
                  {acciones.estadosPermitidos.map((e) => (
                    <option key={e} value={e}>
                      {NOMBRE_ESTADO[e] || e}
                    </option>
                  ))}
                </select>
                <textarea
                  placeholder="Motivo del cambio"
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                />
                <button
                  className={styles.btn}
                  disabled={enviando || !nuevoEstado}
                  onClick={() =>
                    ejecutar(
                      () => apiClient.actualizarEstado(solicitud.id, nuevoEstado, motivo),
                      `Estado actualizado a ${NOMBRE_ESTADO[nuevoEstado] || nuevoEstado}`,
                      () => setMotivo('')
                    )
                  }
                >
                  Actualizar estado
                </button>
              </div>
            )}

            {!hayAcciones && (
              <div className={styles.card}>
                <h3>Sin acciones disponibles</h3>
                <p>
                  {solicitud.estado === 'CERRADA'
                    ? 'La solicitud está cerrada. Solo un supervisor o administrador puede reabrirla.'
                    : 'Tu rol no tiene acciones pendientes sobre esta solicitud en su estado actual.'}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className={styles.card}>
          <h3>Historial de cambios</h3>
          {solicitud.historialesCambios.length === 0 ? (
            <p>Sin cambios registrados</p>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Usuario</th>
                  <th>Cambio</th>
                  <th>Detalle</th>
                  <th>Motivo</th>
                </tr>
              </thead>
              <tbody>
                {solicitud.historialesCambios.map((cambio) => (
                  <tr key={cambio.id}>
                    <td>{new Date(cambio.createdAt).toLocaleString()}</td>
                    <td>
                      {cambio.usuario?.nombre} {cambio.usuario?.apellido}
                    </td>
                    <td>{NOMBRE_CAMBIO[cambio.tipoCambio] || cambio.tipoCambio}</td>
                    <td>
                      {cambio.tipoCambio === 'ESTADO'
                        ? `${cambio.valorAnterior ? (NOMBRE_ESTADO[cambio.valorAnterior] || cambio.valorAnterior) + ' → ' : ''}${
                            NOMBRE_ESTADO[cambio.valorNuevo] || cambio.valorNuevo
                          }`
                        : cambio.tipoCambio === 'ASIGNACION'
                          ? cambio.valorNuevo
                          : (cambio.valorNuevo || '').slice(0, 60)}
                    </td>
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
