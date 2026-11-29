/**
 * Error de negocio con código HTTP asociado.
 * Los servicios lanzan ErrorHttp y el manejador de rutas lo traduce a la respuesta.
 */
export class ErrorHttp extends Error {
  constructor(public status: number, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorHttp';
  }
}

export const noEncontrado = (mensaje: string) => new ErrorHttp(404, mensaje);
export const prohibido = (mensaje: string) => new ErrorHttp(403, mensaje);
export const invalido = (mensaje: string) => new ErrorHttp(400, mensaje);
