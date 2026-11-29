import { prisma } from '../config/database';
import { invalido, noEncontrado } from '../utils/errores';
import { Rol } from '../utils/estados';
import { hashearContraseña, validarFormatoContraseña } from '../utils/password';

export const ROLES: Rol[] = ['ADMIN', 'ESTUDIANTE', 'FUNCIONARIO', 'SUPERVISOR'];

const campos = {
  id: true,
  email: true,
  nombre: true,
  apellido: true,
  telefono: true,
  rol: true,
  activo: true,
  fechaCreacion: true,
  fechaUltimoLogin: true,
};

export class ServicioUsuarios {
    listar(filtros: { rol?: string; activo?: boolean } = {}) {
    if (filtros.rol && !ROLES.includes(filtros.rol as Rol)) {
      throw invalido(`Rol no válido. Use: ${ROLES.join(', ')}`);
    }
    return prisma.usuario.findMany({
      where: {
        ...(filtros.rol && { rol: filtros.rol as Rol }),
        ...(filtros.activo !== undefined && { activo: filtros.activo }),
      },
      select: campos,
      orderBy: [{ rol: 'asc' }, { apellido: 'asc' }],
    });
  }

  async crear(datos: {
    email: string;
    nombre: string;
    apellido: string;
    telefono?: string;
    rol: Rol;
    contraseña: string;
  }) {
    if (!datos.email || !datos.nombre || !datos.apellido || !datos.contraseña) {
      throw invalido('Email, nombre, apellido y contraseña son obligatorios');
    }
    if (!ROLES.includes(datos.rol)) throw invalido(`Rol no válido. Use: ${ROLES.join(', ')}`);

    const { valida, errores } = validarFormatoContraseña(datos.contraseña);
    if (!valida) throw invalido(`Contraseña débil: ${errores.join(', ')}`);

    const email = datos.email.trim().toLowerCase();
    if (await prisma.usuario.findUnique({ where: { email } })) {
      throw invalido('El email ya está registrado');
    }

    return prisma.usuario.create({
      data: {
        email,
        nombre: datos.nombre.trim(),
        apellido: datos.apellido.trim(),
        telefono: datos.telefono?.trim() || null,
        rol: datos.rol,
        passwordHash: await hashearContraseña(datos.contraseña),
      },
      select: campos,
    });
  }

  async actualizar(
    id: string,
    idAdminActual: string,
    datos: { nombre?: string; apellido?: string; telefono?: string; rol?: Rol; activo?: boolean }
  ) {
    const usuario = await prisma.usuario.findUnique({ where: { id } });
    if (!usuario) throw noEncontrado('Usuario no encontrado');

    if (datos.rol !== undefined && !ROLES.includes(datos.rol)) {
      throw invalido(`Rol no válido. Use: ${ROLES.join(', ')}`);
    }
    // Evita que el administrador se quite el acceso a sí mismo por error
    if (id === idAdminActual && (datos.activo === false || (datos.rol && datos.rol !== 'ADMIN'))) {
      throw invalido('No puede desactivarse ni quitarse el rol de administrador a sí mismo');
    }

    return prisma.usuario.update({
      where: { id },
      data: {
        ...(datos.nombre !== undefined && { nombre: datos.nombre.trim() }),
        ...(datos.apellido !== undefined && { apellido: datos.apellido.trim() }),
        ...(datos.telefono !== undefined && { telefono: datos.telefono.trim() || null }),
        ...(datos.rol !== undefined && { rol: datos.rol }),
        ...(datos.activo !== undefined && { activo: datos.activo }),
      },
      select: campos,
    });
  }
}

export const servicioUsuarios = new ServicioUsuarios();
