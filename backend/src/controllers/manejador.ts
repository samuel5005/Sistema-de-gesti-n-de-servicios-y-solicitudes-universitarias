import { Request, Response } from 'express';
import { ErrorHttp } from '../utils/errores';

/**
 * Envuelve un caso de uso y traduce sus errores a respuestas HTTP.
 * Evita repetir try/catch en cada ruta.
 */
export function manejar(
  accion: (req: Request) => Promise<unknown>,
  estadoExito = 200
) {
  return async (req: Request, res: Response): Promise<void> => {
    try {
      const resultado = await accion(req);
      res.status(estadoExito).json(resultado);
    } catch (error) {
      if (error instanceof ErrorHttp) {
        res.status(error.status).json({ error: 'Error', mensaje: error.message });
        return;
      }
      console.error('Error no controlado:', error);
      res.status(500).json({ error: 'Error interno del servidor', mensaje: 'Error procesando la solicitud' });
    }
  };
}
