# Requisitos Funcionales

## RF01: Autenticación y Control de Acceso

**Descripción**: El sistema permitirá el inicio de sesión a usuarios autenticados y controlará el acceso según el rol asignado.

**Actor**: Todos los usuarios

**Precondición**: Usuario registrado en el sistema

**Flujo Principal**:
1. Usuario ingresa correo y contraseña
2. Sistema valida credenciales
3. Si son válidas, genera token JWT
4. Sistema retorna token y datos del usuario
5. Usuario es redirigido a su panel principal

**Postcondición**: Usuario autenticado con acceso según su rol

**Reglas de Negocio**:
- Las contraseñas deben estar cifradas
- El token JWT expira en 24 horas
- Se deben registrar intentos fallidos de login
- Máximo 5 intentos fallidos antes de bloquear temporalmente

---

## RF02: Gestión de Usuarios y Roles

**Descripción**: Solo administradores pueden gestionar usuarios del sistema.

**Actor**: Administrador

**Funcionalidades**:
- Crear nuevo usuario con rol asignado
- Listar todos los usuarios
- Editar datos de usuario
- Cambiar rol de usuario
- Desactivar/activar usuario
- Resetear contraseña

**Precondición**: Usuario con rol Administrador autenticado

**Reglas de Negocio**:
- El correo debe ser único en el sistema
- Se debe validar que el correo sea válido
- No se pueden crear dos administradores en el primer registro
- Los cambios de rol se registran en auditoría

---

## RF03: Gestión de Categorías

**Descripción**: Administrador puede gestionar categorías de solicitudes.

**Actor**: Administrador

**Funcionalidades**:
- Crear categoría (nombre, descripción, código)
- Listar categorías activas
- Editar categoría
- Desactivar categoría

**Reglas de Negocio**:
- El código de categoría debe ser único
- No se pueden eliminar categorías con solicitudes asociadas
- Se pueden desactivar para no permitir nuevas solicitudes

---

## RF04: Registro de Solicitudes

**Descripción**: Los estudiantes pueden registrar nuevas solicitudes de servicios.

**Actor**: Estudiante

**Precondición**: Estudiante autenticado

**Datos de Entrada**:
- Categoría (obligatorio)
- Descripción (obligatorio, 10-500 caracteres)
- Prioridad (Baja, Media, Alta, Urgente)
- Archivos adjuntos (opcional)

**Flujo Principal**:
1. Estudiante selecciona categoría
2. Ingresa descripción y prioridad
3. Adjunta archivos si es necesario
4. Envía solicitud
5. Sistema genera código único
6. Estado inicial: REGISTRADA
7. Se notifica al administrador

**Postcondición**: Solicitud registrada con código único

**Reglas de Negocio**:
- Solo usuarios autenticados pueden registrar
- Categoría debe estar activa
- Descripción es obligatoria
- Se registra automáticamente fecha y usuario

---

## RF05: Consulta de Solicitudes (Estudiante)

**Descripción**: Estudiante consulta sus propias solicitudes.

**Actor**: Estudiante

**Funcionalidades**:
- Listar sus solicitudes (con filtros)
- Ver detalles de una solicitud
- Ver historial de cambios
- Descargar documentos adjuntos

**Filtros Disponibles**:
- Por estado
- Por categoría
- Por fecha
- Por prioridad

**Reglas de Negocio**:
- El estudiante solo ve sus propias solicitudes
- Puede ver todo el historial de cambios

---

## RF06: Consulta de Solicitudes (Funcionario)

**Descripción**: Funcionario consulta solicitudes asignadas a él.

**Actor**: Funcionario

**Funcionalidades**:
- Listar solicitudes asignadas
- Listar solicitudes en proceso
- Ver detalles completos
- Filtrar por estado, categoría, prioridad

**Reglas de Negocio**:
- El funcionario solo ve solicitudes asignadas a él
- Puede ver solicitudes de cualquier estudiante
- Tiene acceso a comentarios internos

---

## RF07: Actualización de Estado

**Descripción**: Actualizar el estado de una solicitud respetando el ciclo de vida.

**Actor**: Funcionario, Supervisor, Administrador (según reglas)

**Estados Permitidos**:
- REGISTRADA → ASIGNADA
- ASIGNADA → EN PROCESO
- EN PROCESO → RESUELTA
- RESUELTA → CERRADA
- Cualquier estado → RECHAZADA (con motivo)
- Cualquier estado (excepto CERRADA) → REABIERTA (con autorización)

**Precondición**: Usuario con permisos, solicitud existe

**Datos**:
- Nuevo estado
- Observación o motivo
- Responsable (si es cambio de asignación)

**Postcondición**: 
- Estado actualizado
- Fecha y usuario registrados
- Entrada en historial creada
- Notificaciones enviadas

---

## RF08: Registro de Observaciones y Solución

**Descripción**: Funcionario registra observaciones y solución aplicada.

**Actor**: Funcionario

**Funcionalidades**:
- Agregar observación a solicitud
- Registrar solución final
- Adjuntar documentos

**Reglas de Negocio**:
- Observaciones son visibles según permisos
- Solución es obligatoria antes de marcar RESUELTA
- Se registra automáticamente fecha y usuario

---

## RF09: Historial de Cambios

**Descripción**: Sistema conserva y permite consultar historial completo.

**Actor**: Todos (con permisos apropiados)

**Información Registrada**:
- Fecha del cambio
- Usuario que realizó el cambio
- Campo modificado
- Valor anterior
- Valor nuevo
- Motivo/Observación

**Funcionalidades**:
- Ver historial de una solicitud
- Filtrar por tipo de cambio
- Descargar reporte de historial

---

## RF10: Notificaciones Internas

**Descripción**: Sistema genera notificaciones automáticas.

**Eventos que Generan Notificaciones**:
- Solicitud registrada (a administrador)
- Solicitud asignada (a funcionario)
- Cambio de estado (a partes interesadas)
- Solución registrada (a estudiante)
- Solicitud cerrada (a estudiante)

**Funcionalidades**:
- Ver notificaciones no leídas
- Marcar como leída
- Acceso desde cualquier sección del sistema

---

## RF11: Reportes y Estadísticas

**Descripción**: Supervisor genera reportes y visualiza estadísticas.

**Actor**: Supervisor, Administrador

**Tipos de Reportes**:
- Por estado
- Por categoría
- Por funcionario/responsable
- Por prioridad
- Por período de tiempo
- Tiempo promedio de resolución
- Solicitudes pendientes

**Funcionalidades**:
- Generar reportes en pantalla
- Descargar en PDF/Excel
- Programar reportes automáticos
- Comparación de períodos

**Gráficas Disponibles**:
- Solicitudes por estado (pie chart)
- Solicitudes por categoría (bar chart)
- Tendencia temporal (line chart)
- Carga de trabajo por funcionario (bar chart)
