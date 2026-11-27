import React, { createContext, useContext } from 'react';
import { useAuth, Usuario } from '../hooks/useAuth';

interface AuthContextType {
  usuario: Usuario | null;
  token: string | null;
  cargando: boolean;
  autenticado: boolean;
  login: (email: string, contraseña: string) => Promise<void>;
  registrar: (email: string, nombre: string, apellido: string, contraseña: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth();

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuthContext debe usarse dentro de AuthProvider');
  }
  return contexto;
}
