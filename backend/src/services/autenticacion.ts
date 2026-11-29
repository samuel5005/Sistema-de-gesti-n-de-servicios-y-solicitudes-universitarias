import { prisma } from '../config/database';
import { hashearContraseña, compararContraseña, validarFormatoContraseña } from '../utils/password';
import { generarToken } from '../utils/jwt';

export interface RegistroDTO {
  email: string;
  nombre: string;
  apellido: string;
  contraseña: string;
  telefono?: string;
}

export interface LoginDTO {
  email: string;
  contraseña: string;
}

export class ServicioAutenticacion {
  async registrar(datos: RegistroDTO) {
    // Validar contraseña
    const { valida, errores } = validarFormatoContraseña(datos.contraseña);
    if (!valida) {
      throw new Error(`Contraseña débil: ${errores.join(', ')}`);
    }

    // Verificar email único
    const usuarioExistente = await prisma.usuario.findUnique({
      where: { email: datos.email },
    });

    if (usuarioExistente) {
      throw new Error('El email ya está registrado');
    }

    // Hashear contraseña
    const passwordHash = await hashearContraseña(datos.contraseña);

    // Crear usuario
    const usuario = await prisma.usuario.create({
      data: {
        email: datos.email,
        nombre: datos.nombre,
        apellido: datos.apellido,
        telefono: datos.telefono,
        passwordHash,
        rol: 'ESTUDIANTE', // Por defecto
      },
      select: {
        id: true,
        email: true,
        nombre: true,
        apellido: true,
        rol: true,
      },
    });

    // Generar token
    const token = generarToken({
      id: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    });

    return {
      usuario,
      token,
    };
  }

  async login(datos: LoginDTO) {
    // Buscar usuario
    const usuario = await prisma.usuario.findUnique({
      where: { email: datos.email },
    });

    if (!usuario) {
      // Registrar intento fallido
      await prisma.auditoriaLogin.create({
        data: {
          usuarioId: null,
          emailIntentado: datos.email,
          exitoso: false,
          motivo: 'Usuario no encontrado',
        },
      });
      throw new Error('Email o contraseña incorrectos');
    }

    // Verificar bloqueado
    if (usuario.bloqueadoHasta && usuario.bloqueadoHasta > new Date()) {
      throw new Error('Cuenta bloqueada temporalmente. Intente más tarde');
    }

    // Comparar contraseña
    const contraseñaValida = await compararContraseña(datos.contraseña, usuario.passwordHash);

    if (!contraseñaValida) {
      // Incrementar intentos fallidos
      await prisma.usuario.update({
        where: { id: usuario.id },
        data: {
          numeroIntentosFallidos: usuario.numeroIntentosFallidos + 1,
          bloqueadoHasta:
            usuario.numeroIntentosFallidos >= 4
              ? new Date(Date.now() + 15 * 60 * 1000) // Bloquear por 15 minutos
              : null,
        },
      });

      throw new Error('Email o contraseña incorrectos');
    }

    // Validar usuario activo
    if (!usuario.activo) {
      throw new Error('Usuario inactivo');
    }

    // Limpiar intentos fallidos y actualizar último login
    await prisma.usuario.update({
      where: { id: usuario.id },
      data: {
        numeroIntentosFallidos: 0,
        bloqueadoHasta: null,
        fechaUltimoLogin: new Date(),
      },
    });

    // Registrar login exitoso
    await prisma.auditoriaLogin.create({
      data: {
        usuarioId: usuario.id,
        exitoso: true,
      },
    });

    // Generar token
    const token = generarToken({
      id: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    });

    return {
      usuario: {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        rol: usuario.rol,
      },
      token,
    };
  }

  async obtenerPerfil(usuarioId: string) {
    const usuario = await prisma.usuario.findUnique({
      where: { id: usuarioId },
      select: {
        id: true,
        email: true,
        nombre: true,
        apellido: true,
        telefono: true,
        rol: true,
        activo: true,
        createdAt: true,
      },
    });

    if (!usuario) {
      throw new Error('Usuario no encontrado');
    }

    return usuario;
  }
}

export const servicioAutenticacion = new ServicioAutenticacion();
