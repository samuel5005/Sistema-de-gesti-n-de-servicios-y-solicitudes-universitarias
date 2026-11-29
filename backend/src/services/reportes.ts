import { prisma } from '../config/database';
import { invalido } from '../utils/errores';

export interface FiltrosReporte {
  desde?: string; // AAAA-MM-DD
  hasta?: string; // AAAA-MM-DD (incluido)
  estado?: string;
  prioridad?: string;
  categoriaId?: string;
  responsableId?: string;
}

function fecha(valor: string, nombre: string, finDeDia = false): Date {
  const d = new Date(`${valor}T${finDeDia ? '23:59:59.999' : '00:00:00'}`);
  if (isNaN(d.getTime())) throw invalido(`Fecha "${nombre}" no válida (use AAAA-MM-DD)`);
  return d;
}

function contar<T>(items: T[], clave: (item: T) => string) {
  const totales: Record<string, number> = {};
  for (const item of items) totales[clave(item)] = (totales[clave(item)] || 0) + 1;
  return totales;
}

export class ServicioReportes {
  async generar(filtros: FiltrosReporte) {
    const where: Record<string, unknown> = {};
    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.prioridad) where.prioridad = filtros.prioridad;
    if (filtros.categoriaId) where.categoriaId = filtros.categoriaId;
    if (filtros.responsableId) where.responsableId = filtros.responsableId;
    if (filtros.desde || filtros.hasta) {
      where.fechaRegistrada = {
        ...(filtros.desde && { gte: fecha(filtros.desde, 'desde') }),
        ...(filtros.hasta && { lte: fecha(filtros.hasta, 'hasta', true) }),
      };
    }

    const solicitudes = await prisma.solicitud.findMany({
      where,
      select: {
        estado: true,
        prioridad: true,
        fechaRegistrada: true,
        fechaResuelta: true,
        categoria: { select: { nombre: true } },
        responsable: { select: { nombre: true, apellido: true } },
      },
    });

    type Fila = (typeof solicitudes)[number];
    const resueltas = solicitudes.filter((s: Fila) => s.fechaResuelta);
    const horas = resueltas.map(
      (s: Fila) => (new Date(s.fechaResuelta!).getTime() - new Date(s.fechaRegistrada).getTime()) / 36e5
    );

    return {
      filtros,
      total: solicitudes.length,
      porEstado: contar(solicitudes, (s: Fila) => s.estado),
      porPrioridad: contar(solicitudes, (s: Fila) => s.prioridad),
      porCategoria: contar(solicitudes, (s: Fila) => s.categoria.nombre),
      porResponsable: contar(solicitudes, (s: Fila) =>
        s.responsable ? `${s.responsable.nombre} ${s.responsable.apellido}` : 'Sin asignar'
      ),
      resueltas: resueltas.length,
      promedioHorasResolucion: horas.length
        ? Math.round((horas.reduce((a: number, b: number) => a + b, 0) / horas.length) * 10) / 10
        : null,
    };
  }
}

export const servicioReportes = new ServicioReportes();
