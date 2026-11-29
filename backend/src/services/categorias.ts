import { prisma } from '../config/database';
import { invalido, noEncontrado } from '../utils/errores';

export class ServicioCategorias {
  listar(incluirInactivas = false) {
    return prisma.categoria.findMany({
      where: incluirInactivas ? {} : { activo: true },
      orderBy: [{ orden: 'asc' }, { nombre: 'asc' }],
      include: { _count: { select: { solicitudes: true } } },
    });
  }

  async crear(datos: { codigo: string; nombre: string; descripcion?: string; orden?: number }) {
    if (!datos.codigo?.trim() || !datos.nombre?.trim()) {
      throw invalido('Código y nombre son obligatorios');
    }
    const codigo = datos.codigo.trim().toUpperCase();
    if (await prisma.categoria.findUnique({ where: { codigo } })) {
      throw invalido('Ya existe una categoría con ese código');
    }
    return prisma.categoria.create({
      data: {
        codigo,
        nombre: datos.nombre.trim(),
        descripcion: datos.descripcion?.trim() || null,
        orden: Number(datos.orden) || 0,
      },
    });
  }

  /**
   * Las categorías no se borran: si tienen solicitudes se perdería la integridad
   * del historial. Se desactivan y dejan de aparecer al registrar.
   */
  async actualizar(
    id: string,
    datos: { nombre?: string; descripcion?: string; orden?: number; activo?: boolean }
  ) {
    const categoria = await prisma.categoria.findUnique({ where: { id } });
    if (!categoria) throw noEncontrado('Categoría no encontrada');
    if (datos.nombre !== undefined && !datos.nombre.trim()) {
      throw invalido('El nombre no puede quedar vacío');
    }
    return prisma.categoria.update({
      where: { id },
      data: {
        ...(datos.nombre !== undefined && { nombre: datos.nombre.trim() }),
        ...(datos.descripcion !== undefined && { descripcion: datos.descripcion.trim() || null }),
        ...(datos.orden !== undefined && { orden: Number(datos.orden) || 0 }),
        ...(datos.activo !== undefined && { activo: datos.activo }),
      },
    });
  }
}

export const servicioCategorias = new ServicioCategorias();
