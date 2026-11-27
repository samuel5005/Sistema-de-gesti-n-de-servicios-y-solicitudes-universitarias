import { prisma } from '../config/database';
import { Prioridad, EstadoSolicitud, TipoCambio } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

export interface CrearSolicitudDTO {
  categoriaId: string;
  descripcion: string;
  prioridad: Prioridad;
}

export interface ActualizarEstadoDTO {
  nuevoEstado: EstadoSolicitud;
  motivo?: string;
}

export class ServicioSolicitudes {
  private generarCodigo(): string {
    const ahora = new Date();
    const año = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const numero = String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    return `${año}-${mes}-${numero}`;
  }

  async crearSolicitud(usuarioId: string, datos: CrearSolicitudDTO) {
    // Validar categoría existe y está activa
    const categoria = await prisma.categoria.findUnique({
      where: { id: datos.categoriaId },
    });

    if (!categoria || !categoria.activo) {
      throw new Error('Categoría no válida o inactiva');
    }

    // Validar descripción
    if (!datos.descripcion || datos.descripcion.length < 10) {
      throw new Error('Descripción requerida (mínimo 10 caracteres)');
    }

    // Generar código único
    const codigo = this.generarCodigo();

    // Crear solicitud
    const solicitud = await prisma.solicitud.create({
      data: {
        codigo,
        solicitanteId: usuarioId,
        categoriaId: datos.categoriaId,
        descripcion: datos.descripcion,
        prioridad: datos.prioridad,
        estado: 'REGISTRADA',
        fechaRegistrada: new Date(),
      },
      include: {
        solicitante: {
          select: {
            id: true,
            email: true,
            nombre: true,
            apellido: true,
          },
        },
        categoria: true,
      },
    });

    // Crear entrada en historial
    await prisma.historialCambios.create({
      data: {
        solicitudId: solicitud.id,
        usuarioId,
        tipoCambio: 'ESTADO',
        valorNuevo: 'REGISTRADA',
        motivo: 'Solicitud creada',
      },
    });

    // Crear notificación para administradores
    const administradores = await prisma.usuario.findMany({
      where: { rol: 'ADMIN' },
    });

    for (const admin of administradores) {
      await prisma.notificacion.create({
        data: {
          usuarioId: admin.id,
          solicitudId: solicitud.id,
          titulo: 'Nueva solicitud registrada',
          contenido: `${solicitud.solicitante.nombre} ${solicitud.solicitante.apellido} registró una solicitud en ${solicitud.categoria.nombre}`,
          tipo: 'SOLICITUD_CREADA',
        },
      });
    }

    return solicitud;
  }

  async obtenerSolicitud(solicitudId: string, usuarioId: string) {
    const solicitud = await prisma.solicitud.findUnique({
      where: { id: solicitudId },
      include: {
        solicitante: {
          select: {
            id: true,
            email: true,
            nombre: true,
            apellido: true,
          },
        },
        categoria: true,
        responsable: {
          select: {
            id: true,
            email: true,
            nombre: true,
            apellido: true,
          },
        },
        historialesCambios: {
          orderBy: { createdAt: 'desc' },
          include: {
            usuario: {
              select: { nombre: true, apellido: true },
            },
          },
        },
        observaciones: {
          orderBy: { createdAt: 'desc' },
          include: {
            usuario: {
              select: { nombre: true, apellido: true },
            },
          },
        },
      },
    });

    if (!solicitud) {
      throw new Error('Solicitud no encontrada');
    }

    // Validar acceso
    const usuario = await prisma.usuario.findUnique({
      where: { id: usuarioId },
    });

    if (usuario?.rol === 'ESTUDIANTE' && solicitud.solicitanteId !== usuarioId) {
      throw new Error('No tienes permiso para acceder a esta solicitud');
    }

    if (usuario?.rol === 'FUNCIONARIO' && solicitud.responsableId !== usuarioId) {
      throw new Error('No tienes permiso para acceder a esta solicitud');
    }

    return solicitud;
  }

  async listarSolicitudesUsuario(usuarioId: string) {
    const usuario = await prisma.usuario.findUnique({
      where: { id: usuarioId },
    });

    if (!usuario) {
      throw new Error('Usuario no encontrado');
    }

    let where: any = {};

    if (usuario.rol === 'ESTUDIANTE') {
      where.solicitanteId = usuarioId;
    } else if (usuario.rol === 'FUNCIONARIO') {
      where.responsableId = usuarioId;
    }

    const solicitudes = await prisma.solicitud.findMany({
      where,
      include: {
        solicitante: {
          select: {
            nombre: true,
            apellido: true,
          },
        },
        categoria: {
          select: {
            nombre: true,
          },
        },
        responsable: {
          select: {
            nombre: true,
            apellido: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return solicitudes;
  }

  async actualizarEstado(
    solicitudId: string,
    usuarioId: string,
    datos: ActualizarEstadoDTO
  ) {
    const solicitud = await prisma.solicitud.findUnique({
      where: { id: solicitudId },
    });

    if (!solicitud) {
      throw new Error('Solicitud no encontrada');
    }

    // Validar transición de estado
    const transicionesValidas: { [key: string]: string[] } = {
      REGISTRADA: ['ASIGNADA', 'RECHAZADA'],
      ASIGNADA: ['EN_PROCESO', 'RECHAZADA', 'REABIERTA'],
      EN_PROCESO: ['RESUELTA', 'RECHAZADA', 'REABIERTA'],
      RESUELTA: ['CERRADA', 'REABIERTA'],
      CERRADA: ['REABIERTA'],
      RECHAZADA: ['REABIERTA', 'REGISTRADA'],
      REABIERTA: ['REGISTRADA', 'ASIGNADA', 'EN_PROCESO', 'RESUELTA', 'CERRADA'],
    };

    if (!transicionesValidas[solicitud.estado]?.includes(datos.nuevoEstado)) {
      throw new Error(
        `No se puede pasar de ${solicitud.estado} a ${datos.nuevoEstado}`
      );
    }

    // Actualizar solicitud
    const solicitudActualizada = await prisma.solicitud.update({
      where: { id: solicitudId },
      data: {
        estado: datos.nuevoEstado,
        ...(datos.nuevoEstado === 'ASIGNADA' && { fechaAsignada: new Date() }),
        ...(datos.nuevoEstado === 'EN_PROCESO' && { fechaIniciada: new Date() }),
        ...(datos.nuevoEstado === 'RESUELTA' && { fechaResuelta: new Date() }),
        ...(datos.nuevoEstado === 'CERRADA' && { fechaCerrada: new Date() }),
      },
      include: {
        solicitante: true,
        responsable: true,
      },
    });

    // Registrar en historial
    await prisma.historialCambios.create({
      data: {
        solicitudId,
        usuarioId,
        tipoCambio: 'ESTADO',
        valorAnterior: solicitud.estado,
        valorNuevo: datos.nuevoEstado,
        motivo: datos.motivo,
      },
    });

    // Crear notificaciones
    const usuariosNotificar = new Set<string>();
    usuariosNotificar.add(solicitudActualizada.solicitanteId);
    if (solicitudActualizada.responsableId) {
      usuariosNotificar.add(solicitudActualizada.responsableId);
    }

    for (const idUsuario of usuariosNotificar) {
      await prisma.notificacion.create({
        data: {
          usuarioId: idUsuario,
          solicitudId,
          titulo: `Solicitud ${datos.nuevoEstado}`,
          contenido: `La solicitud ${solicitud.codigo} cambió de estado a ${datos.nuevoEstado}`,
          tipo: 'CAMBIO_ESTADO',
        },
      });
    }

    return solicitudActualizada;
  }

  async registrarSolucion(solicitudId: string, usuarioId: string, solucion: string) {
    const solicitud = await prisma.solicitud.findUnique({
      where: { id: solicitudId },
    });

    if (!solicitud) {
      throw new Error('Solicitud no encontrada');
    }

    if (solicitud.responsableId !== usuarioId) {
      throw new Error('Solo el responsable puede registrar una solución');
    }

    const actualizada = await prisma.solicitud.update({
      where: { id: solicitudId },
      data: { solucion },
      include: {
        solicitante: true,
      },
    });

    // Registrar en historial
    await prisma.historialCambios.create({
      data: {
        solicitudId,
        usuarioId,
        tipoCambio: 'SOLUCION',
        valorNuevo: solucion.substring(0, 100),
      },
    });

    // Notificar al solicitante
    await prisma.notificacion.create({
      data: {
        usuarioId: actualizada.solicitanteId,
        solicitudId,
        titulo: 'Solución registrada',
        contenido: `Se registró una solución para tu solicitud ${solicitud.codigo}`,
        tipo: 'SOLUCION_REGISTRADA',
      },
    });

    return actualizada;
  }
}

export const servicioSolicitudes = new ServicioSolicitudes();
