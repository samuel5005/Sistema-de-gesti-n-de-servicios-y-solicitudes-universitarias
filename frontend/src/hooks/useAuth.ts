import { useState, useEffect } from 'react';
import { apiClient } from '../services/api';

export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  rol: string;
}

export interface UseAuthReturn {
  usuario: Usuario | null;
  token: string | null;
  cargando: boolean;
  autenticado: boolean;
  login: (email: string, contraseña: string) => Promise<void>;
  registrar: (email: string, nombre: string, apellido: string, contraseña: string) => Promise<void>;
  logout: () => void;
}

export function useAuth(): UseAuthReturn {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Restaurar sesión del storage
    const usuarioGuardado = localStorage.getItem('usuario');
    const tokenGuardado = localStorage.getItem('token');

    if (usuarioGuardado && tokenGuardado) {
      setUsuario(JSON.parse(usuarioGuardado));
      setToken(tokenGuardado);
    }

    setCargando(false);
  }, []);

  const login = async (email: string, contraseña: string) => {
    try {
      const resultado = await apiClient.login(email, contraseña);

      setUsuario(resultado.usuario);
      setToken(resultado.token);

      localStorage.setItem('usuario', JSON.stringify(resultado.usuario));
      localStorage.setItem('token', resultado.token);
    } catch (error) {
      throw new Error('Login fallido');
    }
  };

  const registrar = async (email: string, nombre: string, apellido: string, contraseña: string) => {
    try {
      const resultado = await apiClient.registrar(email, nombre, apellido, contraseña);

      setUsuario(resultado.usuario);
      setToken(resultado.token);

      localStorage.setItem('usuario', JSON.stringify(resultado.usuario));
      localStorage.setItem('token', resultado.token);
    } catch (error) {
      throw new Error('Registro fallido');
    }
  };

  const logout = () => {
    setUsuario(null);
    setToken(null);
    localStorage.removeItem('usuario');
    localStorage.removeItem('token');
  };

  return {
    usuario,
    token,
    cargando,
    autenticado: !!usuario,
    login,
    registrar,
    logout,
  };
}
