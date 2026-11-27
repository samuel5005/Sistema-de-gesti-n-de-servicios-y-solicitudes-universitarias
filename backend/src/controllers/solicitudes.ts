import { Request, Response } from 'express';
import { servicioSolicitudes } from '../services/solicitudes';

export class ControladorSolicitudes {
  async crear(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ error: 'No autorizado' });
        return;
      }

      const { categoriaId, descripcion, prioridad } = req.body;

      if (!categoriaId || !descripcion || !prioridad) {
        res.status(400).json({
          error: 'Validación fallida',
          mensaje: 'Categoría, descripción y prioridad son requeridos',
        });
        return;
      }

      const solicitud = await servicioSolicitudes.crearSolicitud(req.usuario.id, {
        categoriaId,
        descripcion,
        prioridad,
      });

      res.status(201).json({
        mensaje: 'Solicitud creada exitosamente',
        solicitud,
      });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : 'Error creando solicitud';
      res.status(400).json({
        error: 'Error',
        mensaje,
      });
    }
  }

  async obtener(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ error: 'No autorizado' });
        return;
      }

      const { id } = req.params;

      const solicitud = await servicioSolicitudes.obtenerSolicitud(id, req.usuario.id);

      res.status(200).json(solicitud);
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : 'Error obteniendo solicitud';
      const statusCode = mensaje.includes('no encontrada') ? 404 : 400;
      res.status(statusCode).json({
        error: 'Error',
        mensaje,
      });
    }
  }

  async listar(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ error: 'No autorizado' });
        return;
      }

      const solicitudes = await servicioSolicitudes.listarSolicitudesUsuario(req.usuario.id);

      res.status(200).json({
        total: solicitudes.length,
        solicitudes,
      });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : 'Error listando solicitudes';
      res.status(500).json({
        error: 'Error',
        mensaje,
      });
    }
  }

  async actualizarEstado(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ error: 'No autorizado' });
        return;
      }

      const { id } = req.params;
      const { nuevoEstado, motivo } = req.body;

      if (!nuevoEstado) {
        res.status(400).json({
          error: 'Validación fallida',
          mensaje: 'Nuevo estado es requerido',
        });
        return;
      }

      const solicitud = await servicioSolicitudes.actualizarEstado(
        id,
        req.usuario.id,
        { nuevoEstado, motivo }
      );

      res.status(200).json({
        mensaje: 'Estado actualizado exitosamente',
        solicitud,
      });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : 'Error actualizando estado';
      res.status(400).json({
        error: 'Error',
        mensaje,
      });
    }
  }

  async registrarSolucion(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ error: 'No autorizado' });
        return;
      }

      const { id } = req.params;
      const { solucion } = req.body;

      if (!solucion) {
        res.status(400).json({
          error: 'Validación fallida',
          mensaje: 'Solución es requerida',
        });
        return;
      }

      const solicitud = await servicioSolicitudes.registrarSolucion(
        id,
        req.usuario.id,
        solucion
      );

      res.status(200).json({
        mensaje: 'Solución registrada exitosamente',
        solicitud,
      });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : 'Error registrando solución';
      res.status(400).json({
        error: 'Error',
        mensaje,
      });
    }
  }
}

export const controladorSolicitudes = new ControladorSolicitudes();
