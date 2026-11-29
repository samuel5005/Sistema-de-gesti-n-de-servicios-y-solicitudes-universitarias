import { prisma } from '../config/database';
import { ErrorHttp, invalido, noEncontrado, prohibido } from '../utils/errores';
import {
  Estado,
  ESTADOS_ASIGNABLES,
  Rol,
  estadosPermitidos,
  validarTransicion,
} from '../utils/estados';
import { servicioNotificaciones } from './notificaciones';

export const PRIORIDADES = ['BAJA', 'MEDIA', 'ALTA', 'URGENTE'] as const;
export type Prioridad = (typeof PRIORIDADES)[number];

export interface UsuarioActual {
  id: string;
  rol: Rol;
}

export interface CrearSolicitudDTO {
  categoriaId: string;
  descripcion: string;
  prioridad: Prioridad;
}

export interface ActualizarEstadoDTO {
  nuevoEstado: Estado;
  motivo?: string;
}

const resumenUsuario = { select: { id: true, email: true, nombre: true, apellido: true } };

export class ServicioSolicitudes {
  /** Código único y legible: SOL-AAAA-00001 (consecutivo por año). */
  private async generarCodigo(): Promise<string> {
    const año = new Date().getFullYear();
    const prefijo = `SOL-${año}-`;
    const ultima = await prisma.solicitud.findFirst({
      where: { codigo: { startsWith: prefijo } },
      orderBy: { codigo: 'desc' },
      select: { codigo: true },
    });
    const siguiente = ultima ? parseInt(ultima.codigo.slice(prefijo.length), 10) + 1 : 1;
    return `${prefijo}${String(siguiente).padStart(5, '0')}`;
  }

  private async cargar(solicitudId: string) {
    const solicitud = await prisma.solicitud.findUnique({ where: { id: solicitudId } });
    if (!solicitud) throw noEncontrado('Solicitud no encontrada');
    return solicitud;
  }

  private verificarAcceso(
    solicitud: { solicitanteId: string; responsableId: string | null },
    usuario: UsuarioActual
  ) {
    if (usuario.rol === 'ESTUDIANTE' && solicitud.solicitanteId !== usuario.id) {
      throw prohibido('No tienes permiso para acceder a esta solicitud');
    }
    if (usuario.rol === 'FUNCIONARIO' && solicitud.responsableId !== usuario.id) {
      throw prohibido('No tienes permiso para acceder a esta solicitud');
    }
  }

  async crearSolicitud(usuario: UsuarioActual, datos: CrearSolicitudDTO) {
    if (usuario.rol !== 'ESTUDIANTE') {
      throw prohibido('Solo los estudiantes registran solicitudes');
    }

    const categoria = await prisma.categoria.findUnique({ where: { id: datos.categoriaId } });
    if (!categoria || !categoria.activo) throw invalido('Categoría no válida o inactiva');

    if (!datos.descripcion || datos.descripcion.trim().length < 10) {
      throw invalido('Descripción requerida (mínimo 10 caracteres)');
    }
    if (!PRIORIDADES.includes(datos.prioridad)) {
      throw invalido(`Prioridad no válida. Use: ${PRIORIDADES.join(', ')}`);
    }

    const solicitud = await prisma.solicitud.create({
      data: {
        codigo: await this.generarCodigo(),
        solicitanteId: usuario.id,
        categoriaId: datos.categoriaId,
        descripcion: datos.descripcion.trim(),
        prioridad: datos.prioridad,
        estado: 'REGISTRADA', // regla: el estado inicial siempre es REGISTRADA
        fechaRegistrada: new Date(),
      },
      include: { solicitante: resumenUsuario, categoria: true },
    });

    await prisma.historialCambios.create({
      data: {
        solicitudId: solicitud.id,
        usuarioId: usuario.id,
        tipoCambio: 'ESTADO',
        valorNuevo: 'REGISTRADA',
        motivo: 'Solicitud creada',
      },
    });

    await servicioNotificaciones.notificar(await servicioNotificaciones.idsGestores(), {
      solicitudId: solicitud.id,
      titulo: 'Nueva solicitud registrada',
      contenido: `${solicitud.solicitante.nombre} ${solicitud.solicitante.apellido} registró la solicitud ${solicitud.codigo} en ${solicitud.categoria.nombre}`,
      tipo: 'SOLICITUD_CREADA',
    });
    await servicioNotificaciones.notificar([usuario.id], {
      solicitudId: solicitud.id,
      titulo: 'Solicitud registrada',
      contenido: `Tu solicitud quedó registrada con el código ${solicitud.codigo}`,
      tipo: 'SOLICITUD_CREADA',
    });

    return solicitud;
  }

  async obtenerSolicitud(solicitudId: string, usuario: UsuarioActual) {
    const solicitud = await prisma.solicitud.findUnique({
      where: { id: solicitudId },
      include: {
        solicitante: resumenUsuario,
        categoria: true,
        responsable: resumenUsuario,
        historialesCambios: {
          orderBy: { createdAt: 'desc' },
          include: { usuario: { select: { nombre: true, apellido: true } } },
        },
        observaciones: {
          orderBy: { createdAt: 'desc' },
          include: { usuario: { select: { nombre: true, apellido: true, rol: true } } },
        },
      },
    });

    if (!solicitud) throw noEncontrado('Solicitud no encontrada');
    this.verificarAcceso(solicitud, usuario);

    // Le decimos al frontend qué acciones puede ofrecer, según las reglas del servidor
    const acciones = {
      estadosPermitidos: estadosPermitidos({
        estadoActual: solicitud.estado as Estado,
        rol: usuario.rol,
        esResponsable: solicitud.responsableId === usuario.id,
        esSolicitante: solicitud.solicitanteId === usuario.id,
        tieneSolucion: !!solicitud.solucion,
      }),
      puedeAsignar:
        (usuario.rol === 'ADMIN' || usuario.rol === 'SUPERVISOR') &&
        ESTADOS_ASIGNABLES.includes(solicitud.estado as Estado),
      puedeRegistrarSolucion:
        usuario.rol === 'FUNCIONARIO' &&
        solicitud.responsableId === usuario.id &&
        solicitud.estado === 'EN_PROCESO',
      puedeObservar: solicitud.estado !== 'CERRADA',
    };

    return { ...solicitud, acciones };
  }

  async listarSolicitudes(
    usuario: UsuarioActual,
    filtros: { estado?: string; prioridad?: string; categoriaId?: string } = {}
  ) {
    const where: Record<string, unknown> = {};
    if (usuario.rol === 'ESTUDIANTE') where.solicitanteId = usuario.id;
    if (usuario.rol === 'FUNCIONARIO') where.responsableId = usuario.id;
    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.prioridad) where.prioridad = filtros.prioridad;
    if (filtros.categoriaId) where.categoriaId = filtros.categoriaId;

    return prisma.solicitud.findMany({
      where,
      include: {
        solicitante: { select: { nombre: true, apellido: true } },
        categoria: { select: { nombre: true } },
        responsable: { select: { id: true, nombre: true, apellido: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async actualizarEstado(solicitudId: string, usuario: UsuarioActual, datos: ActualizarEstadoDTO) {
    const solicitud = await this.cargar(solicitudId);
    this.verificarAcceso(solicitud, usuario);

    const error = validarTransicion({
      estadoActual: solicitud.estado as Estado,
      nuevoEstado: datos.nuevoEstado,
      rol: usuario.rol,
      esResponsable: solicitud.responsableId === usuario.id,
      esSolicitante: solicitud.solicitanteId === usuario.id,
      tieneSolucion: !!solicitud.solucion,
      motivo: datos.motivo,
    });
    if (error) throw new ErrorHttp(422, error);

    const ahora = new Date();
    const actualizada = await prisma.solicitud.update({
      where: { id: solicitudId },
      data: {
        estado: datos.nuevoEstado,
        ...(datos.nuevoEstado === 'EN_PROCESO' && { fechaIniciada: ahora }),
        ...(datos.nuevoEstado === 'RESUELTA' && { fechaResuelta: ahora }),
        ...(datos.nuevoEstado === 'CERRADA' && { fechaCerrada: ahora }),
        // Al devolver a REGISTRADA se libera el responsable para reasignar
        ...(datos.nuevoEstado === 'REGISTRADA' && { responsableId: null, fechaAsignada: null }),
        // Si la solución no fue satisfactoria, se pide una nueva
        ...(solicitud.estado === 'RESUELTA' && datos.nuevoEstado === 'EN_PROCESO' && {
          solucion: null,
          fechaResuelta: null,
        }),
      },
      include: { solicitante: resumenUsuario, responsable: resumenUsuario },
    });

    await prisma.historialCambios.create({
      data: {
        solicitudId,
        usuarioId: usuario.id,
        tipoCambio: 'ESTADO',
        valorAnterior: solicitud.estado,
        valorNuevo: datos.nuevoEstado,
        motivo: datos.motivo?.trim() || null,
      },
    });

    const interesados = new Set<string>([solicitud.solicitanteId]);
    if (solicitud.responsableId) interesados.add(solicitud.responsableId);
    if (datos.nuevoEstado === 'REABIERTA' || datos.nuevoEstado === 'RECHAZADA') {
      (await servicioNotificaciones.idsGestores()).forEach((id) => interesados.add(id));
    }
    interesados.delete(usuario.id);

    await servicioNotificaciones.notificar(interesados, {
      solicitudId,
      titulo: `Solicitud ${solicitud.codigo}: ${datos.nuevoEstado}`,
      contenido: `La solicitud ${solicitud.codigo} pasó de ${solicitud.estado} a ${datos.nuevoEstado}${
        datos.motivo ? `. Motivo: ${datos.motivo.trim()}` : ''
      }`,
      tipo: 'CAMBIO_ESTADO',
    });

    return actualizada;
  }

  async asignarResponsable(
    solicitudId: string,
    usuario: UsuarioActual,
    datos: { responsableId: string; motivo?: string }
  ) {
    if (usuario.rol !== 'ADMIN' && usuario.rol !== 'SUPERVISOR') {
      throw prohibido('Solo un administrador o supervisor puede asignar responsables');
    }

    const solicitud = await this.cargar(solicitudId);
    if (!ESTADOS_ASIGNABLES.includes(solicitud.estado as Estado)) {
      throw new ErrorHttp(422, `No se puede asignar una solicitud en estado ${solicitud.estado}`);
    }

    const esReasignacion = !!solicitud.responsableId;
    if (esReasignacion && !datos.motivo?.trim()) {
      throw invalido('Debe indicar el motivo de la reasignación');
    }
    if (solicitud.responsableId === datos.responsableId) {
      throw invalido('La solicitud ya está asignada a ese funcionario');
    }

    const responsable = await prisma.usuario.findUnique({ where: { id: datos.responsableId } });
    if (!responsable || responsable.rol !== 'FUNCIONARIO' || !responsable.activo) {
      throw invalido('El responsable debe ser un funcionario activo');
    }

    // Desde REABIERTA se conserva el estado para que el funcionario retome la atención
    const nuevoEstado: Estado = solicitud.estado === 'REABIERTA' ? 'REABIERTA' : 'ASIGNADA';

    const actualizada = await prisma.solicitud.update({
      where: { id: solicitudId },
      data: { responsableId: responsable.id, estado: nuevoEstado, fechaAsignada: new Date() },
      include: { solicitante: resumenUsuario, responsable: resumenUsuario },
    });

    await prisma.historialCambios.create({
      data: {
        solicitudId,
        usuarioId: usuario.id,
        tipoCambio: 'ASIGNACION',
        valorAnterior: solicitud.responsableId,
        valorNuevo: `${responsable.nombre} ${responsable.apellido}`,
        motivo: datos.motivo?.trim() || (esReasignacion ? null : 'Asignación inicial'),
      },
    });
    if (solicitud.estado !== nuevoEstado) {
      await prisma.historialCambios.create({
        data: {
          solicitudId,
          usuarioId: usuario.id,
          tipoCambio: 'ESTADO',
          valorAnterior: solicitud.estado,
          valorNuevo: nuevoEstado,
          motivo: 'Responsable asignado',
        },
      });
    }

    await servicioNotificaciones.notificar([responsable.id], {
      solicitudId,
      titulo: 'Nueva solicitud asignada',
      contenido: `Se te asignó la solicitud ${solicitud.codigo}`,
      tipo: 'ASIGNACION',
    });
    await servicioNotificaciones.notificar([solicitud.solicitanteId], {
      solicitudId,
      titulo: `Solicitud ${solicitud.codigo} asignada`,
      contenido: `Tu solicitud fue asignada a ${responsable.nombre} ${responsable.apellido}`,
      tipo: 'ASIGNACION',
    });
    if (esReasignacion && solicitud.responsableId) {
      await servicioNotificaciones.notificar([solicitud.responsableId], {
        solicitudId,
        titulo: `Solicitud ${solicitud.codigo} reasignada`,
        contenido: `La solicitud ${solicitud.codigo} fue reasignada a otro funcionario`,
        tipo: 'ASIGNACION',
      });
    }

    return actualizada;
  }

  async registrarSolucion(solicitudId: string, usuario: UsuarioActual, solucion: string) {
    const solicitud = await this.cargar(solicitudId);

    if (solicitud.responsableId !== usuario.id) {
      throw prohibido('Solo el responsable puede registrar una solución');
    }
    if (solicitud.estado !== 'EN_PROCESO') {
      throw new ErrorHttp(422, 'La solución solo se registra con la solicitud EN_PROCESO');
    }
    if (!solucion?.trim()) throw invalido('La solución no puede estar vacía');

    const actualizada = await prisma.solicitud.update({
      where: { id: solicitudId },
      data: { solucion: solucion.trim() },
    });

    await prisma.historialCambios.create({
      data: {
        solicitudId,
        usuarioId: usuario.id,
        tipoCambio: 'SOLUCION',
        valorNuevo: solucion.trim().substring(0, 200),
      },
    });

    return actualizada;
  }

  async agregarObservacion(solicitudId: string, usuario: UsuarioActual, contenido: string) {
    const solicitud = await this.cargar(solicitudId);
    this.verificarAcceso(solicitud, usuario);

    if (solicitud.estado === 'CERRADA') {
      throw new ErrorHttp(422, 'Una solicitud cerrada no se puede modificar');
    }
    if (!contenido?.trim()) throw invalido('La observación no puede estar vacía');

    const observacion = await prisma.observacion.create({
      data: { solicitudId, usuarioId: usuario.id, contenido: contenido.trim() },
      include: { usuario: { select: { nombre: true, apellido: true, rol: true } } },
    });

    await prisma.historialCambios.create({
      data: {
        solicitudId,
        usuarioId: usuario.id,
        tipoCambio: 'OBSERVACION',
        valorNuevo: contenido.trim().substring(0, 200),
      },
    });

    const interesados = new Set<string>([solicitud.solicitanteId]);
    if (solicitud.responsableId) interesados.add(solicitud.responsableId);
    interesados.delete(usuario.id);
    await servicioNotificaciones.notificar(interesados, {
      solicitudId,
      titulo: `Nueva observación en ${solicitud.codigo}`,
      contenido: contenido.trim().substring(0, 150),
      tipo: 'OBSERVACION',
    });

    return observacion;
  }
}

export const servicioSolicitudes = new ServicioSolicitudes();
