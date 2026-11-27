# Modelo Entidad-Relación (MER)

## Entidades Principales

### 1. Usuario
Representa a las personas que interactúan con el sistema.

**Atributos**:
- `id` (PK): Identificador único (UUID)
- `email`: Correo electrónico único
- `password_hash`: Contraseña hasheada
- `nombre`: Nombre completo
- `apellido`: Apellido
- `telefono`: Teléfono de contacto
- `rol_id` (FK): Referencia a Rol
- `activo`: Estado del usuario (booleano)
- `fecha_creacion`: Timestamp de creación
- `fecha_ultimo_cambio_password`: Última vez que cambió contraseña
- `fecha_ultimo_login`: Último acceso al sistema
- `numero_intentos_fallidos`: Contador de intentos de login
- `bloqueado_hasta`: Fecha hasta cuando está bloqueado
- `created_at`: Timestamp de creación en BD
- `updated_at`: Timestamp de última actualización

**Restricciones**:
- Email único y validado
- Password hasheado
- Nombre y apellido no nulos

---

### 2. Rol
Define los permisos y perfiles de usuario.

**Atributos**:
- `id` (PK): Identificador único
- `nombre`: Nombre del rol (ADMIN, ESTUDIANTE, FUNCIONARIO, SUPERVISOR)
- `descripcion`: Descripción del rol
- `permisos`: JSON con permisos específicos
- `activo`: Estado del rol
- `created_at`: Timestamp
- `updated_at`: Timestamp

**Roles Predefinidos**:
- ADMIN: Acceso total
- ESTUDIANTE: Crear y consultar propias solicitudes
- FUNCIONARIO: Atender solicitudes asignadas
- SUPERVISOR: Consultar reportes y estadísticas

---

### 3. Categoria
Clasifica las solicitudes por tipo de servicio.

**Atributos**:
- `id` (PK): Identificador único
- `codigo`: Código único de categoría
- `nombre`: Nombre de la categoría
- `descripcion`: Descripción detallada
- `activo`: Estado (activa/inactiva)
- `orden`: Orden de presentación
- `created_at`: Timestamp
- `updated_at`: Timestamp

**Restricciones**:
- Código único
- Nombre no nulo
- Activo por defecto al crear

---

### 4. Solicitud
Representa las solicitudes de servicio.

**Atributos**:
- `id` (PK): Identificador único (UUID)
- `codigo`: Código único (formato: YYYY-MM-NNNNN)
- `solicitante_id` (FK): Usuario que crea la solicitud
- `categoria_id` (FK): Categoría de la solicitud
- `descripcion`: Descripción detallada
- `prioridad`: Enum (BAJA, MEDIA, ALTA, URGENTE)
- `estado`: Enum (REGISTRADA, ASIGNADA, EN_PROCESO, RESUELTA, CERRADA, RECHAZADA, REABIERTA)
- `responsable_id` (FK, nullable): Usuario asignado
- `solucion`: Descripción de la solución aplicada
- `fecha_registrada`: Fecha de creación
- `fecha_asignada`: Fecha de asignación
- `fecha_iniciada`: Fecha de inicio del proceso
- `fecha_resuelta`: Fecha de resolución
- `fecha_cerrada`: Fecha de cierre
- `created_at`: Timestamp
- `updated_at`: Timestamp

**Restricciones**:
- Código único
- Código autogenerado al crear
- Solicitante no puede cambiar
- Estado inicial es REGISTRADA
- Categoría debe estar activa al crear

---

### 5. HistorialCambios
Registra todos los cambios realizados en solicitudes.

**Atributos**:
- `id` (PK): Identificador único
- `solicitud_id` (FK): Solicitud modificada
- `usuario_id` (FK): Usuario que realizó el cambio
- `tipo_cambio`: Enum (ESTADO, ASIGNACION, OBSERVACION, SOLUCION)
- `valor_anterior`: Valor antes del cambio
- `valor_nuevo`: Valor después del cambio
- `motivo`: Motivo del cambio
- `created_at`: Timestamp del cambio

**Restricciones**:
- No nullable
- Se crea automáticamente

---

### 6. Observacion
Comentarios y observaciones sobre solicitudes.

**Atributos**:
- `id` (PK): Identificador único
- `solicitud_id` (FK): Solicitud asociada
- `usuario_id` (FK): Usuario que escribió
- `contenido`: Texto de la observación
- `visible_para`: Enum (TODAS, ESTUDIANTE, SOLO_INTERNOS)
- `created_at`: Timestamp
- `updated_at`: Timestamp

**Restricciones**:
- Contenido no nulo
- Usuario autenticado

---

### 7. Notificacion
Avisos y alertas del sistema.

**Atributos**:
- `id` (PK): Identificador único
- `usuario_id` (FK): Usuario destinatario
- `titulo`: Título de la notificación
- `contenido`: Descripción
- `tipo`: Enum (SOLICITUD_CREADA, ASIGNACION, CAMBIO_ESTADO, etc)
- `solicitud_id` (FK, nullable): Solicitud relacionada
- `leida`: Booleano
- `fecha_lectura`: Timestamp de cuando se leyó
- `created_at`: Timestamp
- `updated_at`: Timestamp

---

### 8. Archivo
Documentos adjuntos a solicitudes.

**Atributos**:
- `id` (PK): Identificador único
- `solicitud_id` (FK): Solicitud asociada
- `nombre_original`: Nombre del archivo
- `nombre_almacenado`: Nombre en servidor
- `tipo_mime`: Tipo MIME del archivo
- `tamanio`: Tamaño en bytes
- `ruta`: Ruta de almacenamiento
- `subido_por` (FK): Usuario que subió
- `created_at`: Timestamp

**Restricciones**:
- Validar tipos de archivo permitidos
- Límite de tamaño (máx 10MB)

---

## Relaciones

```
Usuario (1) ──────── (N) Solicitud (como solicitante)
Usuario (1) ──────── (N) Solicitud (como responsable)
Usuario (1) ──────── (N) HistorialCambios
Usuario (1) ──────── (N) Observacion
Usuario (1) ──────── (N) Notificacion
Usuario (1) ──────── (1) Rol

Rol (1) ──────── (N) Usuario

Categoria (1) ──────── (N) Solicitud

Solicitud (1) ──────── (N) HistorialCambios
Solicitud (1) ──────── (N) Observacion
Solicitud (1) ──────── (N) Notificacion
Solicitud (1) ──────── (N) Archivo
```

## Diagrama Visual

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                   │
│    ┌──────────────┐          ┌─────────────┐                   │
│    │   Usuario    │◄────────┤     Rol     │                   │
│    └──────────────┘          └─────────────┘                   │
│      │            │                                             │
│      │ solicitante│                                             │
│      │ responsable│                                             │
│      │            └──┐                                          │
│      │               │                                          │
│    ┌─┴───────────────┴───────┐                                 │
│    │      Solicitud          │                                 │
│    │  - codigo               │                                 │
│    │  - estado               │                                 │
│    │  - prioridad            │                                 │
│    │  - descripcion          │                                 │
│    │  - solucion             │                                 │
│    │  - fechas               │                                 │
│    └──────┬────────┬─────────┘                                 │
│           │        │                                           │
│      ┌────▼─┐  ┌───┴──────────┐                               │
│      │  Cat │  │   Historial  │                               │
│      │      │  │   Cambios    │                               │
│      └──────┘  └──────────────┘                               │
│                                                                 │
│    ┌──────────────────────────────────────────────┐           │
│    │  Observacion  │  Notificacion  │  Archivo    │           │
│    └──────────────────────────────────────────────┘           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Cardinalidades

| Relación | Cardinalidad | Descripción |
|----------|-------------|-------------|
| Usuario - Rol | (N:1) | Muchos usuarios por rol |
| Usuario - Solicitud (solicitante) | (1:N) | Un usuario crea muchas solicitudes |
| Usuario - Solicitud (responsable) | (1:N) | Un funcionario atiende muchas solicitudes |
| Categoria - Solicitud | (1:N) | Una categoría tiene muchas solicitudes |
| Solicitud - HistorialCambios | (1:N) | Una solicitud tiene muchos cambios registrados |
| Solicitud - Observacion | (1:N) | Una solicitud puede tener muchas observaciones |
| Solicitud - Notificacion | (1:N) | Una solicitud genera muchas notificaciones |
| Solicitud - Archivo | (1:N) | Una solicitud puede tener varios archivos |
