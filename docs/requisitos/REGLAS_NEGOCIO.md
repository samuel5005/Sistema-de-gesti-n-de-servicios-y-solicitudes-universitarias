# Reglas de Negocio

## Gestión de Solicitudes

### RN01: Ciclo de Vida de Solicitudes
- **Descripción**: Las solicitudes siguen un ciclo de vida definido
- **Estados Obligatorios**: REGISTRADA → ASIGNADA → EN PROCESO → RESUELTA → CERRADA
- **Estados Opcionales**: RECHAZADA, REABIERTA
- **Transiciones Válidas**:
  - REGISTRADA puede pasar a: ASIGNADA, RECHAZADA
  - ASIGNADA puede pasar a: EN PROCESO, RECHAZADA, REABIERTA
  - EN PROCESO puede pasar a: RESUELTA, RECHAZADA, REABIERTA
  - RESUELTA puede pasar a: CERRADA, REABIERTA
  - CERRADA puede pasar a: REABIERTA (solo con autorización)
  - RECHAZADA puede pasar a: REABIERTA, REGISTRADA
  - REABIERTA puede pasar a cualquier estado válido

### RN02: Creación de Solicitud
- Solo usuarios autenticados pueden crear solicitudes
- Se requiere categoría activa
- Se requiere descripción (mínimo 10 caracteres, máximo 500)
- Fecha se asigna automáticamente al momento de registro
- Usuario creador se asigna automáticamente
- El estado inicial es siempre REGISTRADA
- Se genera automáticamente un código único (formato: YYYY-MM-NNNNN)

### RN03: Asignación de Responsable
- Solo administrador o supervisor pueden asignar solicitudes
- Un funcionario puede tener múltiples solicitudes asignadas
- Se debe registrar fecha y usuario que realizó la asignación
- Se notifica automáticamente al funcionario asignado

### RN04: Cambio de Estado
- Cada cambio de estado debe registrar:
  - Fecha del cambio
  - Usuario que realizó el cambio
  - Estado anterior y nuevo
  - Motivo u observación
- Los cambios se persisten en el historial

### RN05: Requisitos para Marcar como Resuelta
- Debe haber una descripción de solución registrada
- El funcionario debe ser el responsable actual
- Se debe registrar una observación final
- Se notifica al estudiante automáticamente

### RN06: Restricciones de Solicitud Cerrada
- Una solicitud CERRADA no puede modificarse
- Excepción: Puede reabrirse con autorización del administrador
- Se mantiene acceso de lectura para auditoría

### RN07: Reapertura de Solicitud
- Requiere autorización del administrador
- Se debe especificar motivo de reapertura
- El estado vuelve al anterior a CERRADA
- Se registra en el historial

## Gestión de Usuarios

### RN08: Autenticación
- Contraseñas deben cumplir requisitos:
  - Mínimo 8 caracteres
  - Al menos una mayúscula
  - Al menos un número
  - Al menos un carácter especial
- Las contraseñas se almacenan hasheadas (bcrypt)
- Token JWT expira en 24 horas

### RN09: Control de Acceso por Rol
- **Administrador**: Acceso total al sistema
- **Estudiante**: Solo ve sus propias solicitudes
- **Funcionario**: Ve solicitudes asignadas y sus datos asociados
- **Supervisor**: Acceso de lectura a reportes y estadísticas

### RN10: Intentos de Login
- Máximo 5 intentos fallidos consecutivos
- Después del 5to intento, bloquear por 15 minutos
- Se registran todos los intentos en auditoría

### RN11: Gestión de Usuarios
- El correo debe ser único en el sistema
- El correo debe validarse con formato estándar
- Se debe registrar fecha de creación de usuario
- Se debe registrar fecha del último cambio de contraseña

## Categorías

### RN12: Categorías de Solicitud
- Cada solicitud debe asociarse a una categoría
- Las categorías pueden estar ACTIVAS o INACTIVAS
- No se pueden asignar solicitudes a categorías inactivas
- Las categorías inactivas mantienen sus solicitudes asociadas

## Validaciones

### RN13: Validaciones de Datos
- Correo electrónico: Formato válido RFC 5322
- Teléfono: Formato válido para el país
- Descripciones: No pueden estar vacías
- Fechas: Formato ISO 8601 (YYYY-MM-DD)
- Prioridades: Solo valores definidos (BAJA, MEDIA, ALTA, URGENTE)

## Notificaciones

### RN14: Eventos de Notificación
- **Solicitud Creada**: Notificar a administrador
- **Solicitud Asignada**: Notificar a funcionario
- **Estado Actualizado**: Notificar a partes interesadas
- **Solución Registrada**: Notificar a estudiante
- **Solicitud Cerrada**: Notificar a estudiante

### RN15: Retención de Notificaciones
- Las notificaciones se conservan en base de datos
- El usuario puede marcar como leída
- Se mantienen para auditoría histórica

## Reportes

### RN16: Acceso a Reportes
- Solo supervisores y administradores pueden generar reportes
- Los reportes no incluyen datos sensibles (contraseñas)
- Los reportes pueden descargarse en PDF y Excel

### RN17: Tiempos de Reporte
- El sistema calcula automáticamente:
  - Tiempo de asignación (REGISTRADA a ASIGNADA)
  - Tiempo de inicio (ASIGNADA a EN PROCESO)
  - Tiempo de resolución (EN PROCESO a RESUELTA)
  - Tiempo total (REGISTRADA a CERRADA)

## Auditoría

### RN18: Registro de Cambios
- Todos los cambios en solicitudes se registran
- Se registra automáticamente:
  - Usuario responsable
  - Fecha y hora exacta
  - Cambios realizados
  - IP del usuario (si es aplicable)

### RN19: Integridad de Datos
- El campo `solicitante` no puede cambiar en una solicitud
- El código de solicitud no puede cambiar
- La fecha de registro no puede cambiar
- Se mantiene consistencia referencial con base de datos

## Privacidad

### RN20: Privacidad de Solicitudes
- Estudiante solo ve sus solicitudes
- Funcionario solo ve solicitudes asignadas
- Administrador y supervisor ven todas (con permisos)
- Se registran accesos para auditoría
