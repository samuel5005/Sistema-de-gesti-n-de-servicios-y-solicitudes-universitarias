import express from 'express';
import cors from 'cors';
import 'express-async-errors';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { middleware_autenticacion as auth, middleware_requiereRol as rol } from './middleware/autenticacion';
import { controladorAutenticacion } from './controllers/autenticacion';
import { manejar } from './controllers/manejador';
import { servicioSolicitudes } from './services/solicitudes';
import { servicioUsuarios } from './services/usuarios';
import { servicioCategorias } from './services/categorias';
import { servicioNotificaciones } from './services/notificaciones';
import { servicioReportes } from './services/reportes';

const app = express();

app.use(cors({ origin: env.CORS_ORIGINS, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const usuarioActual = (req: express.Request) => req.usuario!;
const texto = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
const booleano = (v: unknown) => (v === 'true' || v === true ? true : v === 'false' || v === false ? false : undefined);

// ── Autenticación (públicas) ────────────────────────────────────────────────
app.post('/api/auth/registrar', (req, res) => controladorAutenticacion.registrar(req, res));
app.post('/api/auth/login', (req, res) => controladorAutenticacion.login(req, res));
app.get('/api/auth/perfil', auth, (req, res) => controladorAutenticacion.perfil(req, res));

// ── Solicitudes ─────────────────────────────────────────────────────────────
app.post(
  '/api/solicitudes',
  auth,
  rol('ESTUDIANTE'),
  manejar((req) => servicioSolicitudes.crearSolicitud(usuarioActual(req), req.body), 201)
);
app.get(
  '/api/solicitudes',
  auth,
  manejar(async (req) => {
    const solicitudes = await servicioSolicitudes.listarSolicitudes(usuarioActual(req), {
      estado: texto(req.query.estado),
      prioridad: texto(req.query.prioridad),
      categoriaId: texto(req.query.categoriaId),
    });
    return { total: solicitudes.length, solicitudes };
  })
);
app.get(
  '/api/solicitudes/:id',
  auth,
  manejar((req) => servicioSolicitudes.obtenerSolicitud(req.params.id, usuarioActual(req)))
);
app.patch(
  '/api/solicitudes/:id/estado',
  auth,
  manejar((req) => servicioSolicitudes.actualizarEstado(req.params.id, usuarioActual(req), req.body))
);
app.post(
  '/api/solicitudes/:id/asignar',
  auth,
  rol('ADMIN', 'SUPERVISOR'),
  manejar((req) => servicioSolicitudes.asignarResponsable(req.params.id, usuarioActual(req), req.body))
);
app.post(
  '/api/solicitudes/:id/solucion',
  auth,
  rol('FUNCIONARIO'),
  manejar((req) =>
    servicioSolicitudes.registrarSolucion(req.params.id, usuarioActual(req), req.body?.solucion)
  )
);
app.post(
  '/api/solicitudes/:id/observaciones',
  auth,
  manejar(
    (req) => servicioSolicitudes.agregarObservacion(req.params.id, usuarioActual(req), req.body?.contenido),
    201
  )
);

// ── Usuarios (administración) ───────────────────────────────────────────────
// El supervisor puede listar (lo necesita para elegir funcionario al asignar)
app.get(
  '/api/usuarios',
  auth,
  rol('ADMIN', 'SUPERVISOR'),
  manejar((req) =>
    servicioUsuarios.listar({
      rol: req.usuario!.rol === 'SUPERVISOR' ? 'FUNCIONARIO' : texto(req.query.rol),
      activo: req.usuario!.rol === 'SUPERVISOR' ? true : booleano(req.query.activo),
    })
  )
);
app.post('/api/usuarios', auth, rol('ADMIN'), manejar((req) => servicioUsuarios.crear(req.body), 201));
app.patch(
  '/api/usuarios/:id',
  auth,
  rol('ADMIN'),
  manejar((req) => servicioUsuarios.actualizar(req.params.id, usuarioActual(req).id, req.body))
);

// ── Categorías ──────────────────────────────────────────────────────────────
app.get(
  '/api/categorias',
  auth,
  manejar((req) =>
    servicioCategorias.listar(req.usuario!.rol === 'ADMIN' && booleano(req.query.todas) === true)
  )
);
app.post('/api/categorias', auth, rol('ADMIN'), manejar((req) => servicioCategorias.crear(req.body), 201));
app.patch(
  '/api/categorias/:id',
  auth,
  rol('ADMIN'),
  manejar((req) => servicioCategorias.actualizar(req.params.id, req.body))
);

// ── Notificaciones internas ─────────────────────────────────────────────────
app.get(
  '/api/notificaciones',
  auth,
  manejar((req) => servicioNotificaciones.listar(usuarioActual(req).id, booleano(req.query.noLeidas) === true))
);
app.patch(
  '/api/notificaciones/leer-todas',
  auth,
  manejar((req) => servicioNotificaciones.marcarTodasLeidas(usuarioActual(req).id))
);
app.patch(
  '/api/notificaciones/:id/leida',
  auth,
  manejar((req) => servicioNotificaciones.marcarLeida(req.params.id, usuarioActual(req).id))
);

// ── Reportes (supervisor y administrador) ───────────────────────────────────
app.get(
  '/api/reportes',
  auth,
  rol('SUPERVISOR', 'ADMIN'),
  manejar((req) =>
    servicioReportes.generar({
      desde: texto(req.query.desde),
      hasta: texto(req.query.hasta),
      estado: texto(req.query.estado),
      prioridad: texto(req.query.prioridad),
      categoriaId: texto(req.query.categoriaId),
      responsableId: texto(req.query.responsableId),
    })
  )
);

// ── Salud y errores ─────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

app.use((req, res) => {
  res.status(404).json({ error: 'No encontrado', ruta: req.path, metodo: req.method });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Error interno del servidor',
    mensaje: env.isDevelopment ? err.message : 'Error procesando la solicitud',
  });
});

async function iniciar() {
  try {
    await connectDatabase();
    app.listen(env.PORT, () => {
      console.log(`✓ Servidor ejecutándose en puerto ${env.PORT}`);
      console.log(`✓ Ambiente: ${env.NODE_ENV}`);
      console.log(`✓ CORS orígenes: ${env.CORS_ORIGINS.join(', ')}`);
    });
  } catch (error) {
    console.error('✗ Error iniciando servidor:', error);
    process.exit(1);
  }
}

iniciar();

process.on('SIGINT', async () => {
  console.log('\nShutdown signal recibido...');
  process.exit(0);
});
