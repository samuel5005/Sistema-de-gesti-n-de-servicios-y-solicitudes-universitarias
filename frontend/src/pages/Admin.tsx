import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../stores/AuthContext';
import { apiClient, mensajeError } from '../services/api';
import { useAvisos } from '../components/Avisos';
import { Marca } from '../components/Marca';
import styles from './Admin.module.css';

interface Usuario {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  rol: string;
  activo: boolean;
}

interface Categoria {
  id: string;
  codigo: string;
  nombre: string;
  descripcion?: string | null;
  activo: boolean;
  _count?: { solicitudes: number };
}

const ROLES = ['ESTUDIANTE', 'FUNCIONARIO', 'SUPERVISOR', 'ADMIN'];
const NOMBRE_ROL: Record<string, string> = {
  ADMIN: 'Administrador',
  ESTUDIANTE: 'Estudiante',
  FUNCIONARIO: 'Funcionario',
  SUPERVISOR: 'Supervisor',
};

const usuarioVacio = { email: '', nombre: '', apellido: '', rol: 'ESTUDIANTE', contraseña: '' };
const categoriaVacia = { codigo: '', nombre: '', descripcion: '' };

export function Admin() {
  const navigate = useNavigate();
  const { usuario, logout } = useAuthContext();
  const [tab, setTab] = useState<'usuarios' | 'categorias'>('usuarios');
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const avisos = useAvisos();
  const [mostrarFormUsuario, setMostrarFormUsuario] = useState(false);
  const [mostrarFormCategoria, setMostrarFormCategoria] = useState(false);
  const [nuevoUsuario, setNuevoUsuario] = useState(usuarioVacio);
  const [nuevaCategoria, setNuevaCategoria] = useState(categoriaVacia);

  useEffect(() => {
    if (usuario?.rol !== 'ADMIN') {
      navigate('/dashboard');
      return;
    }
    cargarDatos();
  }, []);

  async function cargarDatos() {
    try {
      const [usrs, cats] = await Promise.all([
        apiClient.listarUsuarios(),
        apiClient.listarCategorias(true),
      ]);
      setUsuarios(usrs);
      setCategorias(cats);
    } catch (err) {
      avisos.error(mensajeError(err, 'Error cargando datos'));
    } finally {
      setCargando(false);
    }
  }

  async function ejecutar(accion: () => Promise<unknown>, exito: string) {
    try {
      await accion();
      avisos.exito(exito);
      await cargarDatos();
      return true;
    } catch (err) {
      avisos.error(mensajeError(err));
      return false;
    }
  }

  async function crearUsuario(e: React.FormEvent) {
    e.preventDefault();
    const ok = await ejecutar(() => apiClient.crearUsuario(nuevoUsuario), 'Usuario creado');
    if (ok) {
      setNuevoUsuario(usuarioVacio);
      setMostrarFormUsuario(false);
    }
  }

  async function crearCategoria(e: React.FormEvent) {
    e.preventDefault();
    const ok = await ejecutar(() => apiClient.crearCategoria(nuevaCategoria), 'Categoría creada');
    if (ok) {
      setNuevaCategoria(categoriaVacia);
      setMostrarFormCategoria(false);
    }
  }

  function editarCategoria(cat: Categoria) {
    const nombre = window.prompt('Nuevo nombre de la categoría', cat.nombre);
    if (nombre === null || nombre.trim() === cat.nombre) return;
    ejecutar(() => apiClient.actualizarCategoria(cat.id, { nombre }), 'Categoría actualizada');
  }

  function manejarLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Marca titulo="Panel de administración" />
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


        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${tab === 'usuarios' ? styles.active : ''}`}
            onClick={() => setTab('usuarios')}
          >
            Usuarios ({usuarios.length})
          </button>
          <button
            className={`${styles.tab} ${tab === 'categorias' ? styles.active : ''}`}
            onClick={() => setTab('categorias')}
          >
            Categorías ({categorias.length})
          </button>
        </div>

        {cargando && <p>Cargando...</p>}

        {!cargando && tab === 'usuarios' && (
          <div className={styles.section}>
            <h2>Gestión de usuarios</h2>
            <button className={styles.btnPrimary} onClick={() => setMostrarFormUsuario(!mostrarFormUsuario)}>
              {mostrarFormUsuario ? 'Cancelar' : '+ Nuevo usuario'}
            </button>

            {mostrarFormUsuario && (
              <form className={styles.formulario} onSubmit={crearUsuario}>
                <input
                  required
                  placeholder="Nombre"
                  value={nuevoUsuario.nombre}
                  onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, nombre: e.target.value })}
                />
                <input
                  required
                  placeholder="Apellido"
                  value={nuevoUsuario.apellido}
                  onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, apellido: e.target.value })}
                />
                <input
                  required
                  type="email"
                  placeholder="Correo institucional"
                  value={nuevoUsuario.email}
                  onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, email: e.target.value })}
                />
                <input
                  required
                  type="password"
                  placeholder="Contraseña inicial"
                  value={nuevoUsuario.contraseña}
                  onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, contraseña: e.target.value })}
                />
                <select
                  value={nuevoUsuario.rol}
                  onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, rol: e.target.value })}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {NOMBRE_ROL[r]}
                    </option>
                  ))}
                </select>
                <button type="submit" className={styles.btnPrimary}>
                  Crear usuario
                </button>
              </form>
            )}

            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Correo</th>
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
                    <td>
                      {usr.nombre} {usr.apellido}
                    </td>
                    <td>
                      <select
                        value={usr.rol}
                        disabled={usr.id === usuario?.id}
                        onChange={(e) =>
                          ejecutar(
                            () => apiClient.actualizarUsuario(usr.id, { rol: e.target.value }),
                            `Rol de ${usr.nombre} actualizado`
                          )
                        }
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {NOMBRE_ROL[r]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <span className={usr.activo ? styles.activo : styles.inactivo}>
                        {usr.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <button
                        className={styles.btnAccion}
                        disabled={usr.id === usuario?.id}
                        onClick={() =>
                          ejecutar(
                            () => apiClient.actualizarUsuario(usr.id, { activo: !usr.activo }),
                            `${usr.nombre} ${usr.activo ? 'desactivado' : 'activado'}`
                          )
                        }
                      >
                        {usr.activo ? 'Desactivar' : 'Activar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!cargando && tab === 'categorias' && (
          <div className={styles.section}>
            <h2>Gestión de categorías</h2>
            <button
              className={styles.btnPrimary}
              onClick={() => setMostrarFormCategoria(!mostrarFormCategoria)}
            >
              {mostrarFormCategoria ? 'Cancelar' : '+ Nueva categoría'}
            </button>

            {mostrarFormCategoria && (
              <form className={styles.formulario} onSubmit={crearCategoria}>
                <input
                  required
                  placeholder="Código (ej. TEC)"
                  value={nuevaCategoria.codigo}
                  onChange={(e) => setNuevaCategoria({ ...nuevaCategoria, codigo: e.target.value })}
                />
                <input
                  required
                  placeholder="Nombre"
                  value={nuevaCategoria.nombre}
                  onChange={(e) => setNuevaCategoria({ ...nuevaCategoria, nombre: e.target.value })}
                />
                <input
                  placeholder="Descripción"
                  value={nuevaCategoria.descripcion}
                  onChange={(e) => setNuevaCategoria({ ...nuevaCategoria, descripcion: e.target.value })}
                />
                <button type="submit" className={styles.btnPrimary}>
                  Crear categoría
                </button>
              </form>
            )}

            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Código</th>
                  <th>Solicitudes</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {categorias.map((cat) => (
                  <tr key={cat.id}>
                    <td>{cat.nombre}</td>
                    <td>{cat.codigo}</td>
                    <td>{cat._count?.solicitudes ?? 0}</td>
                    <td>
                      <span className={cat.activo ? styles.activo : styles.inactivo}>
                        {cat.activo ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td>
                      <button className={styles.btnAccion} onClick={() => editarCategoria(cat)}>
                        Renombrar
                      </button>
                      <button
                        className={styles.btnAccion}
                        onClick={() =>
                          ejecutar(
                            () => apiClient.actualizarCategoria(cat.id, { activo: !cat.activo }),
                            `Categoría ${cat.activo ? 'desactivada' : 'activada'}`
                          )
                        }
                      >
                        {cat.activo ? 'Desactivar' : 'Activar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={styles.nota}>
              Las categorías no se eliminan: se desactivan para conservar el historial de las
              solicitudes asociadas.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
