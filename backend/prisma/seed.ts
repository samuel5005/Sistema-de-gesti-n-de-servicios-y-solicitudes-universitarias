import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de base de datos...');

  try {
    // Limpiar datos existentes
    console.log('🧹 Limpiando datos existentes...');
    await prisma.auditoriaLogin.deleteMany();
    await prisma.archivo.deleteMany();
    await prisma.notificacion.deleteMany();
    await prisma.observacion.deleteMany();
    await prisma.historialCambios.deleteMany();
    await prisma.solicitud.deleteMany();
    await prisma.categoria.deleteMany();
    await prisma.usuario.deleteMany();

    // Crear categorías
    console.log('📁 Creando categorías...');
    const categorias = await Promise.all([
      prisma.categoria.create({
        data: {
          codigo: 'TEC',
          nombre: 'Soporte Técnico',
          descripcion: 'Problemas técnicos con sistemas universitarios',
          activo: true,
          orden: 1,
        },
      }),
      prisma.categoria.create({
        data: {
          codigo: 'ADM',
          nombre: 'Trámites Administrativos',
          descripcion: 'Solicitudes administrativas y trámites',
          activo: true,
          orden: 2,
        },
      }),
      prisma.categoria.create({
        data: {
          codigo: 'BIB',
          nombre: 'Biblioteca',
          descripcion: 'Servicios y solicitudes de biblioteca',
          activo: true,
          orden: 3,
        },
      }),
      prisma.categoria.create({
        data: {
          codigo: 'SAL',
          nombre: 'Salud y Bienestar',
          descripcion: 'Servicios de salud estudiantil',
          activo: true,
          orden: 4,
        },
      }),
      prisma.categoria.create({
        data: {
          codigo: 'FIN',
          nombre: 'Financiero',
          descripcion: 'Solicitudes sobre pagos y financiamiento',
          activo: true,
          orden: 5,
        },
      }),
    ]);

    // Crear usuarios
    console.log('👥 Creando usuarios...');
    const passwordHashAdmin = await bcrypt.hash('Admin123!', 10);
    const passwordHashEst = await bcrypt.hash('Estudiante123!', 10);
    const passwordHashFunc = await bcrypt.hash('Funcionario123!', 10);
    const passwordHashSup = await bcrypt.hash('Supervisor123!', 10);

    const admin = await prisma.usuario.create({
      data: {
        email: 'admin@universidad.edu',
        nombre: 'Admin',
        apellido: 'Sistema',
        passwordHash: passwordHashAdmin,
        rol: 'ADMIN',
        activo: true,
      },
    });

    const estudiante1 = await prisma.usuario.create({
      data: {
        email: 'estudiante1@universidad.edu',
        nombre: 'Juan',
        apellido: 'Pérez',
        telefono: '555-1234',
        passwordHash: passwordHashEst,
        rol: 'ESTUDIANTE',
        activo: true,
      },
    });

    const estudiante2 = await prisma.usuario.create({
      data: {
        email: 'estudiante2@universidad.edu',
        nombre: 'María',
        apellido: 'González',
        telefono: '555-5678',
        passwordHash: passwordHashEst,
        rol: 'ESTUDIANTE',
        activo: true,
      },
    });

    const funcionario1 = await prisma.usuario.create({
      data: {
        email: 'funcionario1@universidad.edu',
        nombre: 'Carlos',
        apellido: 'López',
        telefono: '555-9999',
        passwordHash: passwordHashFunc,
        rol: 'FUNCIONARIO',
        activo: true,
      },
    });

    const funcionario2 = await prisma.usuario.create({
      data: {
        email: 'funcionario2@universidad.edu',
        nombre: 'Ana',
        apellido: 'Martínez',
        telefono: '555-8888',
        passwordHash: passwordHashFunc,
        rol: 'FUNCIONARIO',
        activo: true,
      },
    });

    const supervisor = await prisma.usuario.create({
      data: {
        email: 'supervisor@universidad.edu',
        nombre: 'Roberto',
        apellido: 'Torres',
        telefono: '555-7777',
        passwordHash: passwordHashSup,
        rol: 'SUPERVISOR',
        activo: true,
      },
    });

    // Crear solicitudes de ejemplo
    console.log('📋 Creando solicitudes de ejemplo...');

    // Solicitud 1 - REGISTRADA
    await prisma.solicitud.create({
      data: {
        codigo: 'SOL-2024-00001',
        solicitanteId: estudiante1.id,
        categoriaId: categorias[0].id,
        descripcion: 'No puedo acceder al portal de estudiantes. Me aparece un error de conexión.',
        prioridad: 'ALTA',
        estado: 'REGISTRADA',
        fechaRegistrada: new Date('2024-11-25'),
      },
    });

    // Solicitud 2 - ASIGNADA
    const solicitud2 = await prisma.solicitud.create({
      data: {
        codigo: 'SOL-2024-00002',
        solicitanteId: estudiante2.id,
        categoriaId: categorias[1].id,
        descripcion: 'Necesito una certificación de matrícula para un trámite bancario.',
        prioridad: 'MEDIA',
        estado: 'ASIGNADA',
        responsableId: funcionario1.id,
        fechaRegistrada: new Date('2024-11-24'),
        fechaAsignada: new Date('2024-11-25'),
      },
    });

    // Crear historial para solicitud 2
    await prisma.historialCambios.create({
      data: {
        solicitudId: solicitud2.id,
        usuarioId: admin.id,
        tipoCambio: 'ASIGNACION',
        valorNuevo: 'Carlos López',
        motivo: 'Asignación inicial',
      },
    });

    // Crear notificación
    await prisma.notificacion.create({
      data: {
        usuarioId: funcionario1.id,
        solicitudId: solicitud2.id,
        titulo: 'Nueva solicitud asignada',
        contenido: 'Se te asignó la solicitud de certificación de María González',
        tipo: 'ASIGNACION',
      },
    });

    console.log('✅ Seed completado exitosamente');
    console.log('\n📧 Usuarios creados:');
    console.log(`  Admin: admin@universidad.edu / Admin123!`);
    console.log(`  Estudiante 1: estudiante1@universidad.edu / Estudiante123!`);
    console.log(`  Estudiante 2: estudiante2@universidad.edu / Estudiante123!`);
    console.log(`  Funcionario 1: funcionario1@universidad.edu / Funcionario123!`);
    console.log(`  Funcionario 2: funcionario2@universidad.edu / Funcionario123!`);
    console.log(`  Supervisor: supervisor@universidad.edu / Supervisor123!`);
  } catch (error) {
    console.error('❌ Error en seed:', error);
    throw error;
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
