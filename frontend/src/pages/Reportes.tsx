import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../stores/AuthContext';
import { apiClient, mensajeError } from '../services/api';
import { useAvisos } from '../components/Avisos';
import { Marca } from '../components/Marca';
import styles from './Reportes.module.css';

interface Reporte {
  total: number;
  porEstado: Record<string, number>;
  porPrioridad: Record<string, number>;
  porCategoria: Record<string, number>;
  porResponsable: Record<string, number>;
  resueltas: number;
  promedioHorasResolucion: number | null;
}

const filtrosVacios = { desde: '', hasta: '', estado: '', prioridad: '', categoriaId: '', responsableId: '' };

function Barras({ titulo, datos, total }: { titulo: string; datos: Record<string, number>; total: number }) {
  const filas = Object.entries(datos).sort((a, b) => b[1] - a[1]);
  return (
    <div className={styles.section}>
      <h2>{titulo}</h2>
      {filas.length === 0 ? (
        <p>Sin datos para los filtros seleccionados.</p>
      ) : (
        <div className={styles.barras}>
          {filas.map(([nombre, cantidad]) => (
            <div key={nombre} className={styles.barra}>
              <span>{nombre}</span>
              <div className={styles.progress}>
                <div className={styles.fill} style={{ width: `${total ? (cantidad / total) * 100 : 0}%` }} />
              </div>
              <span>{cantidad}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Reportes() {
  const navigate = useNavigate();
  const { usuario, logout } = useAuthContext();
  const [filtros, setFiltros] = useState(filtrosVacios);
  const [reporte, setReporte] = useState<Reporte | null>(null);
  const [categorias, setCategorias] = useState<{ id: string; nombre: string }[]>([]);
  const [funcionarios, setFuncionarios] = useState<{ id: string; nombre: string; apellido: string }[]>([]);
  const [cargando, setCargando] = useState(true);
  const avisos = useAvisos();

  useEffect(() => {
    if (usuario?.rol !== 'SUPERVISOR' && usuario?.rol !== 'ADMIN') {
      navigate('/dashboard');
      return;
    }
    apiClient.listarCategorias(usuario?.rol === 'ADMIN').then(setCategorias).catch(() => undefined);
    apiClient.listarUsuarios({ rol: 'FUNCIONARIO' }).then(setFuncionarios).catch(() => undefined);
    generar(filtrosVacios);
  }, []);

  async function generar(f: typeof filtros) {
    setCargando(true);
    try {
      setReporte(await apiClient.obtenerReporte(f));
    } catch (err) {
      avisos.error(mensajeError(err, 'Error generando el reporte'));
    } finally {
      setCargando(false);
    }
  }

  function cambiar(campo: keyof typeof filtros, valor: string) {
    setFiltros((prev) => ({ ...prev, [campo]: valor }));
  }

  function manejarLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Marca titulo="Reportes y estadísticas" />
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

        <form
          className={`${styles.section} ${styles.filtros}`}
          onSubmit={(e) => {
            e.preventDefault();
            generar(filtros);
          }}
        >
          <label>
            Desde
            <input type="date" value={filtros.desde} onChange={(e) => cambiar('desde', e.target.value)} />
          </label>
          <label>
            Hasta
            <input type="date" value={filtros.hasta} onChange={(e) => cambiar('hasta', e.target.value)} />
          </label>
          <label>
            Estado
            <select value={filtros.estado} onChange={(e) => cambiar('estado', e.target.value)}>
              <option value="">Todos</option>
              {['REGISTRADA', 'ASIGNADA', 'EN_PROCESO', 'RESUELTA', 'CERRADA', 'RECHAZADA', 'REABIERTA'].map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </label>
          <label>
            Prioridad
            <select value={filtros.prioridad} onChange={(e) => cambiar('prioridad', e.target.value)}>
              <option value="">Todas</option>
              {['BAJA', 'MEDIA', 'ALTA', 'URGENTE'].map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label>
            Categoría
            <select value={filtros.categoriaId} onChange={(e) => cambiar('categoriaId', e.target.value)}>
              <option value="">Todas</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            Responsable
            <select value={filtros.responsableId} onChange={(e) => cambiar('responsableId', e.target.value)}>
              <option value="">Todos</option>
              {funcionarios.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nombre} {f.apellido}
                </option>
              ))}
            </select>
          </label>
          <div className={styles.botonesFiltro}>
            <button type="submit" className={styles.btnGenerar}>
              Generar reporte
            </button>
            <button
              type="button"
              className={styles.backBtn}
              onClick={() => {
                setFiltros(filtrosVacios);
                generar(filtrosVacios);
              }}
            >
              Limpiar
            </button>
          </div>
        </form>

        {cargando && <p>Generando reporte...</p>}

        {!cargando && reporte && (
          <>
            <div className={styles.estadísticas}>
              <div className={styles.tarjeta}>
                <h3>Solicitudes en el periodo</h3>
                <p className={styles.numero}>{reporte.total}</p>
              </div>
              <div className={styles.tarjeta}>
                <h3>Resueltas</h3>
                <p className={styles.numero}>{reporte.resueltas}</p>
              </div>
              <div className={styles.tarjeta}>
                <h3>Tiempo promedio de resolución</h3>
                <p className={styles.numero}>
                  {reporte.promedioHorasResolucion === null ? '—' : `${reporte.promedioHorasResolucion} h`}
                </p>
              </div>
            </div>

            <Barras titulo="Por estado" datos={reporte.porEstado} total={reporte.total} />
            <Barras titulo="Por prioridad" datos={reporte.porPrioridad} total={reporte.total} />
            <Barras titulo="Por categoría" datos={reporte.porCategoria} total={reporte.total} />
            <Barras titulo="Por responsable" datos={reporte.porResponsable} total={reporte.total} />
          </>
        )}
      </main>
    </div>
  );
}
