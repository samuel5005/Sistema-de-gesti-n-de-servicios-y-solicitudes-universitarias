import { Request, Response, NextFunction } from 'express';
import { extraerTokenDelHeader, verificarToken } from '../utils/jwt';

declare global {
  namespace Express {
    interface Request {
      usuario?: {
        id: string;
        email: string;
        rol: string;
      };
    }
  }
}

export function middleware_autenticacion(req: Request, res: Response, next: NextFunction): void {
  try {
    const token = extraerTokenDelHeader(req.headers.authorization);

    if (!token) {
      res.status(401).json({
        error: 'No autorizado',
        mensaje: 'Token no proporcionado',
      });
      return;
    }

    const payload = verificarToken(token);

    if (!payload) {
      res.status(401).json({
        error: 'No autorizado',
        mensaje: 'Token inválido o expirado',
      });
      return;
    }

    req.usuario = {
      id: payload.id,
      email: payload.email,
      rol: payload.rol,
    };

    next();
  } catch (error) {
    res.status(500).json({
      error: 'Error interno del servidor',
      mensaje: 'Error en autenticación',
    });
  }
}

export function middleware_requiereRol(...rolesPermitidos: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.usuario) {
      res.status(401).json({
        error: 'No autorizado',
        mensaje: 'Usuario no autenticado',
      });
      return;
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      res.status(403).json({
        error: 'Prohibido',
        mensaje: `Rol requerido: ${rolesPermitidos.join(', ')}`,
      });
      return;
    }

    next();
  };
}
