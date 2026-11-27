# Historias de Usuario

## HU-01: Crear Solicitud (Estudiante)

**Como** estudiante  
**Quiero** registrar una nueva solicitud de servicio  
**Para que** la universidad atienda mi solicitud

### Criterios de Aceptación
- [ ] Puedo seleccionar una categoría de servicio
- [ ] Puedo escribir una descripción detallada (mínimo 10 caracteres)
- [ ] Puedo establecer el nivel de prioridad
- [ ] Se genera automáticamente un código único para mi solicitud
- [ ] Se registra automáticamente la fecha y hora
- [ ] Recibo una confirmación visual cuando se crea exitosamente

### Notas
- La solicitud debe validar todos los campos antes de guardar
- Se debe notificar automáticamente al administrador

---

## HU-02: Ver mis Solicitudes (Estudiante)

**Como** estudiante  
**Quiero** consultar todas mis solicitudes anteriores  
**Para que** pueda seguir el estado de cada una

### Criterios de Aceptación
- [ ] Veo una lista de todas mis solicitudes
- [ ] Puedo filtrar por estado (Registrada, Asignada, En Proceso, Resuelta, Cerrada)
- [ ] Puedo ver el estado actual de cada solicitud con color distintivo
- [ ] Puedo hacer clic en una solicitud para ver sus detalles
- [ ] Veo la fecha de creación y última actualización

### Notas
- Las solicitudes deben estar paginadas (máximo 10 por página)
- Debo ordenar por fecha de creación más reciente primero

---

## HU-03: Ver Detalle de Solicitud (Estudiante)

**Como** estudiante  
**Quiero** ver todos los detalles de mi solicitud  
**Para que** sepa exactamente qué está pasando con ella

### Criterios de Aceptación
- [ ] Veo el código, categoría, descripción y prioridad
- [ ] Veo el estado actual y quién es el responsable
- [ ] Puedo ver el historial completo de cambios
- [ ] Veo las observaciones agregadas por el funcionario
- [ ] Puedo ver la solución cuando esté disponible

### Notas
- El historial debe mostrar fecha, usuario, tipo de cambio y motivo
- Debo poder descargar documentos adjuntos

---

## HU-04: Atender Solicitud (Funcionario)

**Como** funcionario  
**Quiero** actualizar el estado de una solicitud asignada  
**Para que** el estudiante sepa que estoy trabajando en ella

### Criterios de Aceptación
- [ ] Veo solo las solicitudes asignadas a mí
- [ ] Puedo cambiar el estado siguiendo el flujo permitido
- [ ] Debo escribir un motivo para cada cambio de estado
- [ ] Se registra automáticamente la fecha y hora del cambio
- [ ] El estudiante recibe una notificación

### Notas
- No puedo cambiar a estados no permitidos
- El cambio debe persistir en la base de datos

---

## HU-05: Registrar Solución (Funcionario)

**Como** funcionario  
**Quiero** registrar la solución aplicada a una solicitud  
**Para que** quede documentado qué se hizo para resolverla

### Criterios de Aceptación
- [ ] Puedo escribir una descripción detallada de la solución
- [ ] Puedo adjuntar documentos o evidencias
- [ ] Se registra automáticamente la fecha
- [ ] El estudiante es notificado de la solución
- [ ] La solicitud se puede cerrar después

### Notas
- La solución es obligatoria antes de marcar como Resuelta
- Se debe validar que haya texto en la solución

---

## HU-06: Ver Reportes (Supervisor)

**Como** supervisor  
**Quiero** ver estadísticas y reportes del sistema  
**Para que** pueda evaluar el desempeño y tomar decisiones

### Criterios de Aceptación
- [ ] Veo el total de solicitudes en el sistema
- [ ] Veo desglose por estado (Registrada, Asignada, etc.)
- [ ] Veo desglose por prioridad
- [ ] Puedo filtrar por rango de fechas
- [ ] Veo tablas con datos detallados de cada solicitud

### Notas
- Los reportes deben ser exportables a PDF/Excel
- Se deben actualizar en tiempo real

---

## HU-07: Gestionar Usuarios (Admin)

**Como** administrador  
**Quiero** crear, editar y desactivar usuarios  
**Para que** controle quién tiene acceso al sistema

### Criterios de Aceptación
- [ ] Puedo crear un nuevo usuario con email, nombre y rol
- [ ] Puedo cambiar el rol de un usuario existente
- [ ] Puedo activar o desactivar usuarios
- [ ] Se valida que el email sea único
- [ ] Se registra en auditoría quién hizo cada cambio

### Notas
- No puedo eliminar el administrador principal
- Los usuarios reciben contraseña temporal

---

## HU-08: Gestionar Categorías (Admin)

**Como** administrador  
**Quiero** crear y editar las categorías de solicitudes  
**Para que** mantenga actualizado el catálogo de servicios

### Criterios de Aceptación
- [ ] Puedo crear una nueva categoría
- [ ] Puedo editar nombre y descripción
- [ ] Puedo activar o desactivar categorías
- [ ] No puedo eliminar categorías que tengan solicitudes
- [ ] Se valida que el código sea único

### Notas
- Las categorías inactivas no aparecen en el formulario de solicitud
- El cambio es inmediato

---

## HU-09: Autenticarme (Todos)

**Como** usuario del sistema  
**Quiero** iniciar sesión con mi email y contraseña  
**Para que** solo yo pueda ver mis datos

### Criterios de Aceptación
- [ ] Puedo ingresar email y contraseña
- [ ] Se valida la identidad
- [ ] Se genera un token de sesión
- [ ] Soy redirigido a mi dashboard
- [ ] Se registra cada login en auditoría

### Notas
- Máximo 5 intentos fallidos antes de bloquear 15 minutos
- La contraseña debe cumplir requisitos de seguridad

---

## HU-10: Ver Notificaciones (Todos)

**Como** usuario del sistema  
**Quiero** ver notificaciones de eventos importantes  
**Para que** sepa cuando algo cambió en mis solicitudes

### Criterios de Aceptación
- [ ] Veo notificaciones internas cuando se crea una solicitud
- [ ] Veo notificaciones cuando hay cambios de estado
- [ ] Puedo marcar notificaciones como leídas
- [ ] Veo un contador de notificaciones no leídas
- [ ] Las notificaciones persisten en la base de datos

### Notas
- Las notificaciones se muestran en tiempo real
- Cada notificación enlaza a la solicitud relacionada

---

## HU-11: Registrar Observación (Funcionario)

**Como** funcionario  
**Quiero** agregar observaciones o comentarios a una solicitud  
**Para que** quede documentado el progreso y detalles

### Criterios de Aceptación
- [ ] Puedo escribir una observación
- [ ] Se registra automáticamente quién la escribió y cuándo
- [ ] Puedo elegir si es visible al estudiante o solo para internos
- [ ] Se guarda en el historial de la solicitud
- [ ] Puedo ver todas las observaciones previas

### Notas
- Las observaciones deben ser editables por quien las escribió
- Se registra si fueron editadas
