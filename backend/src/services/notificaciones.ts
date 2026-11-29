import { prisma } from '../config/database';
import { noEncontrado } from '../utils/errores';

/**
 * Notificaciones internas (patrón Observer simplificado): cada evento de una
 * solicitud llama a notificar() con los usuarios interesados.
 */
export class ServicioNotificaciones {
  async notificar(
    usuarioIds: Iterable<string>,
    datos: { solicitudId?: string; titulo: string; contenido: string; tipo: string }
  ) {
    const ids = [...new Set(usuarioIds)];
    if (ids.length === 0) return;
    await prisma.notificacion.createMany({
      data: ids.map((usuarioId) => ({ usuarioId, ...datos })),
    });
  }

  async idsGestores(): Promise<string[]> {
    const gestores = await prisma.usuario.findMany({
      where: { rol: { in: ['ADMIN', 'SUPERVISOR'] }, activo: true },
      select: { id: true },
    });
    return gestores.map((g: { id: string }) => g.id);
  }

  async listar(usuarioId: string, soloNoLeidas = false) {
    const notificaciones = await prisma.notificacion.findMany({
      where: { usuarioId, ...(soloNoLeidas && { leida: false }) },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    const noLeidas = await prisma.notificacion.count({ where: { usuarioId, leida: false } });
    return { noLeidas, notificaciones };
  }

  async marcarLeida(id: string, usuarioId: string) {
    const notificacion = await prisma.notificacion.findFirst({ where: { id, usuarioId } });
    if (!notificacion) throw noEncontrado('Notificación no encontrada');
    return prisma.notificacion.update({
      where: { id },
      data: { leida: true, fechaLectura: new Date() },
    });
  }

  async marcarTodasLeidas(usuarioId: string) {
    const r = await prisma.notificacion.updateMany({
      where: { usuarioId, leida: false },
      data: { leida: true, fechaLectura: new Date() },
    });
    return { actualizadas: r.count };
  }
}

export const servicioNotificaciones = new ServicioNotificaciones();
