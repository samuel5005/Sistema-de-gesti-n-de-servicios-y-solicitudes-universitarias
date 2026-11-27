import express from 'express';
import cors from 'cors';
import 'express-async-errors';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { middleware_autenticacion, middleware_requiereRol } from './middleware/autenticacion';
import { controladorAutenticacion } from './controllers/autenticacion';
import { controladorSolicitudes } from './controllers/solicitudes';

const app = express();

// Middleware global
app.use(cors({
  origin: env.CORS_ORIGIN,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas de Autenticación (públicas)
app.post('/api/auth/registrar', (req, res) => controladorAutenticacion.registrar(req, res));
app.post('/api/auth/login', (req, res) => controladorAutenticacion.login(req, res));

// Rutas de Perfil (requiere autenticación)
app.get('/api/auth/perfil', middleware_autenticacion, (req, res) =>
  controladorAutenticacion.perfil(req, res)
);

// Rutas de Solicitudes
app.post('/api/solicitudes', middleware_autenticacion, (req, res) =>
  controladorSolicitudes.crear(req, res)
);

app.get('/api/solicitudes/:id', middleware_autenticacion, (req, res) =>
  controladorSolicitudes.obtener(req, res)
);

app.get('/api/solicitudes', middleware_autenticacion, (req, res) =>
  controladorSolicitudes.listar(req, res)
);

app.patch('/api/solicitudes/:id/estado', middleware_autenticacion, (req, res) =>
  controladorSolicitudes.actualizarEstado(req, res)
);

app.post('/api/solicitudes/:id/solucion', middleware_autenticacion, (req, res) =>
  controladorSolicitudes.registrarSolucion(req, res)
);

// Ruta de salud
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({
    error: 'No encontrado',
    ruta: req.path,
    metodo: req.method,
  });
});

// Manejo de errores global
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Error interno del servidor',
    mensaje: env.isDevelopment ? err.message : 'Error procesando la solicitud',
  });
});

// Iniciar servidor
async function iniciar() {
  try {
    await connectDatabase();

    app.listen(env.PORT, () => {
      console.log(`✓ Servidor ejecutándose en puerto ${env.PORT}`);
      console.log(`✓ Ambiente: ${env.NODE_ENV}`);
      console.log(`✓ CORS origen: ${env.CORS_ORIGIN}`);
    });
  } catch (error) {
    console.error('✗ Error iniciando servidor:', error);
    process.exit(1);
  }
}

iniciar();

// Manejo de señales para graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutdown signal recibido...');
  process.exit(0);
});
