import axios, { AxiosInstance, AxiosError } from 'axios';

// En desarrollo se usa el proxy de Vite (/api). En producción se define
// VITE_API_URL con la URL del backend desplegado, por ejemplo:
// VITE_API_URL=https://mi-backend.onrender.com/api
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

/** Extrae el mensaje que envía el servidor para mostrarlo al usuario. */
export function mensajeError(err: unknown, porDefecto = 'Ocurrió un error inesperado'): string {
  if (axios.isAxiosError(err)) {
    const datos = err.response?.data as { mensaje?: string } | undefined;
    if (datos?.mensaje) return datos.mensaje;
    if (!err.response) return 'No hay conexión con el servidor';
  }
  return err instanceof Error ? err.message : porDefecto;
}

class APIClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: { 'Content-Type': 'application/json' },
    });

    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        // Sesión vencida o usuario desactivado: volver al inicio de sesión
        const esLogin = error.config?.url?.includes('/auth/login');
        if (error.response?.status === 401 && !esLogin) {
          localStorage.removeItem('token');
          localStorage.removeItem('usuario');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // ── Autenticación ──────────────────────────────────────
  async registrar(email: string, nombre: string, apellido: string, contraseña: string) {
    return (await this.client.post('/auth/registrar', { email, nombre, apellido, contraseña })).data;
  }

  async login(email: string, contraseña: string) {
    return (await this.client.post('/auth/login', { email, contraseña })).data;
  }

  async obtenerPerfil() {
    return (await this.client.get('/auth/perfil')).data;
  }

  // ── Solicitudes ────────────────────────────────────────
  async crearSolicitud(categoriaId: string, descripcion: string, prioridad: string) {
    return (await this.client.post('/solicitudes', { categoriaId, descripcion, prioridad })).data;
  }

  async obtenerSolicitud(id: string) {
    return (await this.client.get(`/solicitudes/${id}`)).data;
  }

  async listarSolicitudes() {
    return (await this.client.get('/solicitudes')).data;
  }

  async actualizarEstado(id: string, nuevoEstado: string, motivo?: string) {
    return (await this.client.patch(`/solicitudes/${id}/estado`, { nuevoEstado, motivo })).data;
  }

  async asignarResponsable(id: string, responsableId: string, motivo?: string) {
    return (await this.client.post(`/solicitudes/${id}/asignar`, { responsableId, motivo })).data;
  }

  async registrarSolucion(id: string, solucion: string) {
    return (await this.client.post(`/solicitudes/${id}/solucion`, { solucion })).data;
  }

  async agregarObservacion(id: string, contenido: string) {
    return (await this.client.post(`/solicitudes/${id}/observaciones`, { contenido })).data;
  }

  // ── Categorías ─────────────────────────────────────────
  async listarCategorias(todas = false) {
    return (await this.client.get('/categorias', { params: todas ? { todas: true } : {} })).data;
  }

  async crearCategoria(datos: { codigo: string; nombre: string; descripcion?: string }) {
    return (await this.client.post('/categorias', datos)).data;
  }

  async actualizarCategoria(id: string, datos: Record<string, unknown>) {
    return (await this.client.patch(`/categorias/${id}`, datos)).data;
  }

  // ── Usuarios ───────────────────────────────────────────
  async listarUsuarios(filtros: { rol?: string } = {}) {
    return (await this.client.get('/usuarios', { params: filtros })).data;
  }

  async crearUsuario(datos: {
    email: string;
    nombre: string;
    apellido: string;
    rol: string;
    contraseña: string;
  }) {
    return (await this.client.post('/usuarios', datos)).data;
  }

  async actualizarUsuario(id: string, datos: Record<string, unknown>) {
    return (await this.client.patch(`/usuarios/${id}`, datos)).data;
  }

  // ── Notificaciones ─────────────────────────────────────
  async listarNotificaciones() {
    return (await this.client.get('/notificaciones')).data;
  }

  async marcarNotificacionLeida(id: string) {
    return (await this.client.patch(`/notificaciones/${id}/leida`)).data;
  }

  async marcarTodasLeidas() {
    return (await this.client.patch('/notificaciones/leer-todas')).data;
  }

  // ── Reportes ───────────────────────────────────────────
  async obtenerReporte(filtros: Record<string, string>) {
    const params = Object.fromEntries(Object.entries(filtros).filter(([, v]) => v));
    return (await this.client.get('/reportes', { params })).data;
  }
}

export const apiClient = new APIClient();
