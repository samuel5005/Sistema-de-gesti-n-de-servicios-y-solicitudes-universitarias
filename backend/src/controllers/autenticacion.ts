import { Request, Response } from 'express';
import { servicioAutenticacion } from '../services/autenticacion';

export class ControladorAutenticacion {
  async registrar(req: Request, res: Response): Promise<void> {
    try {
      const { email, nombre, apellido, contraseña, telefono } = req.body;

      // Validación básica
      if (!email || !nombre || !apellido || !contraseña) {
        res.status(400).json({
          error: 'Validación fallida',
          mensaje: 'Email, nombre, apellido y contraseña son requeridos',
        });
        return;
      }

      const resultado = await servicioAutenticacion.registrar({
        email,
        nombre,
        apellido,
        contraseña,
        telefono,
      });

      res.status(201).json({
        mensaje: 'Usuario registrado exitosamente',
        usuario: resultado.usuario,
        token: resultado.token,
      });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : 'Error en registro';
      res.status(400).json({
        error: 'Registro fallido',
        mensaje,
      });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, contraseña } = req.body;

      if (!email || !contraseña) {
        res.status(400).json({
          error: 'Validación fallida',
          mensaje: 'Email y contraseña son requeridos',
        });
        return;
      }

      const resultado = await servicioAutenticacion.login({
        email,
        contraseña,
      });

      res.status(200).json({
        mensaje: 'Login exitoso',
        usuario: resultado.usuario,
        token: resultado.token,
      });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : 'Error en login';
      res.status(401).json({
        error: 'Login fallido',
        mensaje,
      });
    }
  }

  async perfil(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({
          error: 'No autorizado',
          mensaje: 'Usuario no autenticado',
        });
        return;
      }

      const usuario = await servicioAutenticacion.obtenerPerfil(req.usuario.id);

      res.status(200).json({
        usuario,
      });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : 'Error obteniendo perfil';
      res.status(500).json({
        error: 'Error interno',
        mensaje,
      });
    }
  }
}

export const controladorAutenticacion = new ControladorAutenticacion();
