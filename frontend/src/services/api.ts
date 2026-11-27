import axios, { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = '/api';

class APIClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para agregar token
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Interceptor para manejar errores
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('usuario');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );

    // Cargar token del storage
    this.token = localStorage.getItem('token');
  }

  // Autenticación
  async registrar(email: string, nombre: string, apellido: string, contraseña: string) {
    const response = await this.client.post('/auth/registrar', {
      email,
      nombre,
      apellido,
      contraseña,
    });
    return response.data;
  }

  async login(email: string, contraseña: string) {
    const response = await this.client.post('/auth/login', {
      email,
      contraseña,
    });
    return response.data;
  }

  async obtenerPerfil() {
    const response = await this.client.get('/auth/perfil');
    return response.data;
  }

  // Solicitudes
  async crearSolicitud(categoriaId: string, descripcion: string, prioridad: string) {
    const response = await this.client.post('/solicitudes', {
      categoriaId,
      descripcion,
      prioridad,
    });
    return response.data;
  }

  async obtenerSolicitud(id: string) {
    const response = await this.client.get(`/solicitudes/${id}`);
    return response.data;
  }

  async listarSolicitudes() {
    const response = await this.client.get('/solicitudes');
    return response.data;
  }

  async actualizarEstado(id: string, nuevoEstado: string, motivo?: string) {
    const response = await this.client.patch(`/solicitudes/${id}/estado`, {
      nuevoEstado,
      motivo,
    });
    return response.data;
  }

  async registrarSolucion(id: string, solucion: string) {
    const response = await this.client.post(`/solicitudes/${id}/solucion`, {
      solucion,
    });
    return response.data;
  }
}

export const apiClient = new APIClient();
