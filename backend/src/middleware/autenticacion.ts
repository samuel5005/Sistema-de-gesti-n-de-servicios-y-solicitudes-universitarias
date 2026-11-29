import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { extraerTokenDelHeader, verificarToken } from '../utils/jwt';
import { Rol } from '../utils/estados';

declare global {
  namespace Express {
    interface Request {
      usuario?: {
        id: string;
        email: string;
        rol: Rol;
      };
    }
  }
}

/**
 * Verifica el token JWT y vuelve a leer el usuario en la base de datos.
 * Así, si un administrador desactiva a alguien o le cambia el rol,
 * el cambio aplica de inmediato y no cuando el token expire.
 */
export async function middleware_autenticacion(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extraerTokenDelHeader(req.headers.authorization);
    if (!token) {
      res.status(401).json({ error: 'No autorizado', mensaje: 'Token no proporcionado' });
      return;
    }

    const payload = verificarToken(token);
    if (!payload) {
      res.status(401).json({ error: 'No autorizado', mensaje: 'Token inválido o expirado' });
      return;
    }

    const usuario = await prisma.usuario.findUnique({
      where: { id: payload.id },
      select: { id: true, email: true, rol: true, activo: true },
    });
    if (!usuario || !usuario.activo) {
      res.status(401).json({ error: 'No autorizado', mensaje: 'Usuario inexistente o inactivo' });
      return;
    }

    req.usuario = { id: usuario.id, email: usuario.email, rol: usuario.rol as Rol };
    next();
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor', mensaje: 'Error en autenticación' });
  }
}

export function middleware_requiereRol(...rolesPermitidos: Rol[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.usuario) {
      res.status(401).json({ error: 'No autorizado', mensaje: 'Usuario no autenticado' });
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
