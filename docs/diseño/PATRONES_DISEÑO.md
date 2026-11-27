# Patrones de Diseño y Justificación

## 1. Patrón MVC (Model-View-Controller)

### Descripción
El patrón MVC separa la aplicación en tres capas distintas:
- **Model:** Lógica de negocio y datos
- **View:** Presentación visual
- **Controller:** Manejo de solicitudes y coordinación

### Implementación en el Proyecto

```
Backend (Express.js):
├─ Models → Prisma Schema (Usuario, Solicitud, etc.)
├─ Controllers → handlers (autenticacion.ts, solicitudes.ts)
│   └─ Procesan HTTP requests
└─ Routes → Definen endpoints

Frontend (React):
├─ Pages → Componentes principales (Dashboard, NuevaSolicitud)
├─ Stores → Context para estado global (AuthContext)
└─ Services → Comunicación con API (api.ts)
```

### Justificación
- **Separación de responsabilidades:** Cada capa tiene un propósito único
- **Mantenibilidad:** Cambios en UI no afectan lógica de negocio
- **Testing:** Cada componente se puede probar aisladamente
- **Escalabilidad:** Fácil de extender con nuevos modelos/vistas

### Ejemplo de Implementación

**Model (Prisma):**
```prisma
model Solicitud {
  id String @id @default(cuid())
  codigo String @unique
  descripcion String
  estado String
  solicitante Usuario @relation("solicitudes_creadas", fields: [solicitanteId], references: [id])
  solicitanteId String
  responsable Usuario? @relation("solicitudes_asignadas", fields: [responsableId], references: [id])
  responsableId String?
}
```

**Controller (Express):**
```typescript
export async function crearSolicitud(req: Request, res: Response) {
  const { descripcion, categoriaId, prioridad } = req.body;
  
  // Validaciones
  // Crear solicitud
  // Registrar en historial
  // Responder
}
```

**View (React):**
```tsx
export function NuevaSolicitud() {
  const [datos, setDatos] = useState({});
  const handleSubmit = async () => {
    const response = await apiClient.crearSolicitud(datos);
    // Actualizar UI
  };
  // Renderizar formulario
}
```

---

## 2. Patrón Repository (Abstracción de Datos)

### Descripción
Abstrae el acceso a datos, proporcionando una interfaz unificada para operaciones CRUD independiente de la implementación de la base de datos.

### Implementación

```typescript
// No explícitamente en el código, pero Prisma lo implementa:
class SolicitudRepository {
  async crear(datos) { return prisma.solicitud.create({...}) }
  async obtener(id) { return prisma.solicitud.findUnique({...}) }
  async actualizar(id, datos) { return prisma.solicitud.update({...}) }
  async listar() { return prisma.solicitud.findMany({...}) }
}
```

### Justificación
- **Independencia de BD:** Cambiar BD sin modificar lógica
- **Testing:** Fácil hacer mocks de datos
- **Consistencia:** Todas las operaciones pasan por un punto centralizado
- **Auditoría:** Fácil registrar accesos a datos

---

## 3. Patrón Context/Provider (Estado Global)

### Descripción
Gestiona estado global sin prop drilling, usando React Context.

### Implementación

**stores/AuthContext.tsx:**
```typescript
interface AuthContextType {
  usuario: Usuario | null;
  autenticado: boolean;
  cargando: boolean;
  login(email, password): Promise<void>;
  logout(): void;
}

export const AuthContext = createContext<AuthContextType>({...});

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  
  return (
    <AuthContext.Provider value={{usuario, login, logout}}>
      {children}
    </AuthContext.Provider>
  );
}
```

### Justificación
- **Evita prop drilling:** No pasar props a través de múltiples niveles
- **Reutilizable:** useAuthContext() en cualquier componente
- **Centralizado:** Un solo lugar para lógica de autenticación
- **Reactivo:** Cambios se propagan automáticamente

### Uso

```tsx
function Dashboard() {
  const { usuario, logout } = useAuthContext();
  // Usar datos de autenticación
}
```

---

## 4. Patrón Observer (Notificaciones)

### Descripción
Los cambios en un objeto (Solicitud) notifican automáticamente a otros observadores (Notificaciones, HistorialCambios).

### Implementación

```typescript
// En controller, cuando cambia estado:
async cambiarEstado(solicitudId, nuevoEstado) {
  // 1. Actualizar Solicitud
  await solicitud.update({estado: nuevoEstado});
  
  // 2. Registrar en HistorialCambios (Observer)
  await historialCambios.create({
    solicitudId,
    tipoChange: 'CAMBIO_ESTADO',
    valorNuevo: nuevoEstado
  });
  
  // 3. Crear Notificación (Observer)
  await notificacion.create({
    usuarioId: solicitud.solicitanteId,
    titulo: 'Estado cambió',
    mensaje: `Tu solicitud ahora está en ${nuevoEstado}`
  });
}
```

### Justificación
- **Desacoplamiento:** Cambios no dependen de quién observa
- **Extensibilidad:** Fácil agregar nuevos observadores (logs, emails)
- **Consistencia:** Todos los observadores se notifican juntos
- **Automatización:** No hay que llamar a cada notificador manualmente

---

## 5. Patrón Strategy (Cambio de Estado)

### Descripción
Diferentes estrategias para transiciones de estado según roles y estado actual.

### Implementación

```typescript
interface EstadoStrategy {
  puedeCambiarA(nuevoEstado: string): boolean;
  cambiar(solicitud: Solicitud, nuevoEstado: string): Promise<void>;
}

class RegistradaStrategy implements EstadoStrategy {
  puedeCambiarA(nuevoEstado) {
    return ['ASIGNADA', 'RECHAZADA'].includes(nuevoEstado);
  }
}

class EnProcesoStrategy implements EstadoStrategy {
  puedeCambiarA(nuevoEstado) {
    return ['RESUELTA', 'RECHAZADA'].includes(nuevoEstado);
  }
}

// Uso:
const strategy = estrategias[solicitud.estado];
if (strategy.puedeCambiarA(nuevoEstado)) {
  await strategy.cambiar(solicitud, nuevoEstado);
}
```

### Justificación
- **Flexibilidad:** Reglas de transición encapsuladas por estado
- **Mantenibilidad:** Cambiar reglas solo afecta esa estrategia
- **Testeabilidad:** Cada estrategia testeable aisladamente
- **Escalabilidad:** Agregar nuevos estados sin modificar código existente

---

## 6. Patrón Singleton (Configuración)

### Descripción
Una única instancia de Prisma client para toda la aplicación.

### Implementación

**config/database.ts:**
```typescript
let prisma: PrismaClient;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  if (!global.prisma) {
    global.prisma = new PrismaClient();
  }
  prisma = global.prisma;
}

export default prisma;
```

### Justificación
- **Eficiencia:** No crear múltiples conexiones a BD
- **Consistencia:** Mismo cliente en toda la app
- **Control de recursos:** Una sola instancia a gestionar
- **Hot reload:** En desarrollo, no recrear conexión en cada cambio

---

## 7. Patrón Middleware (Autenticación y Autorización)

### Descripción
Intercepta requests para validar autenticación y permisos antes de llegar al controlador.

### Implementación

**middleware/autenticacion.ts:**
```typescript
export async function verificarToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({error: 'No autorizado'});
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    req.usuario = decoded;
    next();
  } catch {
    res.status(401).json({error: 'Token inválido'});
  }
}

export function requiereRol(rol: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.usuario?.rol !== rol) {
      return res.status(403).json({error: 'Sin permisos'});
    }
    next();
  };
}
```

**En routes:**
```typescript
router.post(
  '/solicitudes',
  verificarToken,
  requiereRol('ESTUDIANTE'),
  crearSolicitud
);
```

### Justificación
- **Seguridad:** Validar antes de procesar
- **Reutilización:** Mismo middleware en múltiples rutas
- **Centralización:** Lógica de seguridad en un lugar
- **Separación:** Controllers no se preocupan por autenticación

---

## 8. Patrón DTO (Data Transfer Object)

### Descripción
Objetos especializados para transferir datos entre capas, validando estructura.

### Implementación

```typescript
// No explícitamente en el código, pero usando interfaces:
interface CrearSolicitudDTO {
  descripcion: string;
  prioridad: string;
  categoriaId: string;
}

interface SolicitudResponseDTO {
  id: string;
  codigo: string;
  estado: string;
  prioridad: string;
  fechaRegistrada: string;
}

// En controller:
export async function crearSolicitud(req: Request<any, any, CrearSolicitudDTO>) {
  const { descripcion, prioridad, categoriaId } = req.body;
  
  // Validar DTO
  if (!descripcion || descripcion.length < 10) {
    return res.status(400).json({error: 'Descripción inválida'});
  }
  
  // Crear y transformar
  const solicitud = await solicitudService.crear({...});
  const response: SolicitudResponseDTO = transformar(solicitud);
  res.json(response);
}
```

### Justificación
- **Validación:** Estructura de datos garantizada
- **Transformación:** Preparar datos para transferencia
- **Seguridad:** No exponer campos internos
- **Contrato:** Interfaz clara entre componentes

---

## 9. Patrón Interceptor (Logging)

### Descripción
Intercepta requests/responses para logging y auditoría.

### Implementación

```typescript
app.use((req: Request, res: Response, next: NextFunction) => {
  const inicio = Date.now();
  
  res.on('finish', () => {
    const duracion = Date.now() - inicio;
    console.log({
      metodo: req.method,
      ruta: req.path,
      estado: res.statusCode,
      duracion: `${duracion}ms`,
      usuario: req.usuario?.id,
      timestamp: new Date().toISOString()
    });
  });
  
  next();
});
```

### Justificación
- **Auditoría:** Registrar todos los accesos
- **Debugging:** Entender qué pasó en problemas
- **Monitoring:** Identificar rutas lentas
- **Seguridad:** Detectar patrones anormales

---

## Comparativa de Patrones

| Patrón | Beneficio | Riesgo | Aplica |
|--------|-----------|--------|-------|
| MVC | Separación clara | Boilerplate | ✅ Sí |
| Repository | Abstracción BD | Complejidad | ✅ Sí (Prisma) |
| Context | Estado global | Props drilling | ✅ Sí |
| Observer | Desacoplamiento | Difícil rastrear | ✅ Sí |
| Strategy | Flexibilidad | Overhead | ✅ Sí |
| Singleton | Eficiencia | Global mutable | ✅ Sí |
| Middleware | Seguridad | Orden importa | ✅ Sí |
| DTO | Validación | Verboso | ✅ Sí |
| Interceptor | Auditoría | Performance | ✅ Sí |

---

## Patrones NO Usados (y Por Qué)

### **Factory Pattern**
- **Razón:** No hay creación compleja de objetos, Prisma lo maneja

### **Builder Pattern**
- **Razón:** Prisma Query Builder es suficiente

### **Adapter Pattern**
- **Razón:** No hay necesidad de integrar sistemas heterogéneos

### **Facade Pattern**
- **Razón:** Servicios ya actúan como fachadas

