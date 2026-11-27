# Diagrama y Descripción de Casos de Uso

## Diagrama de Casos de Uso (Texto)

```
                        ┌─────────────────────────────────────┐
                        │  SISTEMA DE GESTIÓN DE SOLICITUDES  │
                        └─────────────────────────────────────┘
                                      │
                 ┌────────────────────┼────────────────────┐
                 │                    │                    │
           ┌──────────┐         ┌──────────┐        ┌──────────┐
           │ESTUDIANTE│         │FUNCIONARIO│      │ADMIN/SUPER│
           └──────────┘         └──────────┘        └──────────┘
                 │                    │                    │
      ┌──────────┴────────┐           │        ┌──────────┴──────────┐
      │                   │           │        │                     │
   ┌──────────┐    ┌──────────────┐  │   ┌──────────┐         ┌──────────────┐
   │Registrarse│   │Ver Solicitudes│  │   │Gestionar │         │Ver Reportes  │
   └──────────┘    └──────────────┘  │   │ Usuarios │         └──────────────┘
      │                   │           │   └──────────┘                │
      │          ┌────────┴────────┐  │        │                     │
      │          │                 │  │        │                     │
   ┌──────────────────┐    ┌────────────────┐  │   ┌──────────┐    ┌──────────────┐
   │Crear Solicitud   │    │Ver Detalle Solicitud│   │Gestionar │    │Generar Stats │
   └──────────────────┘    └────────────────┘  │   │Categorías│    └──────────────┘
           │                     │             │   └──────────┘
           │                     │             │        │
           │                  ┌──────────────┐ │        │
           │                  │Atender       │ │        │
           │                  │Solicitud     │ │        │
           │                  └──────────────┘ │        │
           │                     │             │        │
           │                  ┌──────────────┐ │        │
           └────────────────→│Registrar     │ │        │
                             │Solución      │ │        │
                             └──────────────┘ │        │
                                  │            │        │
                                  │      ┌─────────────┐
                              ┌───────────────┐
                              │Cambiar Estado │
                              └───────────────┘
                                  │
                              ┌───────────────┐
                              │Ver Historial  │
                              └───────────────┘
```

---

## Descripción Detallada de Casos de Uso

### **CU-01: Autenticación**

**Actores:** Estudiante, Funcionario, Supervisor, Admin

**Descripción:** El usuario ingresa sus credenciales (email y contraseña) para acceder al sistema.

**Precondiciones:**
- El usuario está registrado en el sistema
- El usuario no está autenticado actualmente

**Flujo Principal:**
1. El usuario navega a la página de login
2. Ingresa su email
3. Ingresa su contraseña
4. Hace clic en "Iniciar Sesión"
5. El sistema valida las credenciales
6. El sistema genera un token JWT
7. El usuario es redirigido a su dashboard

**Flujo Alterno (Credenciales Inválidas):**
1. El usuario ingresa credenciales incorrectas
2. El sistema muestra mensaje de error
3. El usuario permanece en la página de login

**Postcondiciones:**
- El usuario está autenticado
- El token se almacena localmente
- El usuario ve el dashboard personalizado según su rol

---

### **CU-02: Crear Solicitud**

**Actor:** Estudiante

**Descripción:** Un estudiante crea una nueva solicitud de servicio en el sistema.

**Precondiciones:**
- El usuario está autenticado como Estudiante
- Hay categorías disponibles en el sistema

**Flujo Principal:**
1. El usuario hace clic en "Nueva Solicitud"
2. Completa el formulario con:
   - Categoría (selector)
   - Descripción (texto mínimo 10 caracteres)
   - Prioridad (selector)
3. Hace clic en "Enviar"
4. El sistema valida los datos
5. El sistema crea la solicitud con:
   - Código único (ej: SOL-2024-001)
   - Estado inicial: "Registrada"
   - Fecha de registro
6. El sistema crea registro en Historial
7. Se notifica al administrador
8. El usuario ve confirmación

**Validaciones:**
- Campo descripción no vacío
- Descripción mínimo 10 caracteres
- Categoría debe existir

**Postcondiciones:**
- Solicitud creada con estado "Registrada"
- Entrada en HistorialCambios
- Notificación enviada
- Usuario redirigido a detalle de solicitud

---

### **CU-03: Ver Mis Solicitudes**

**Actor:** Estudiante, Funcionario, Supervisor, Admin

**Descripción:** El usuario visualiza la lista de solicitudes según su rol.

**Precondiciones:**
- El usuario está autenticado

**Flujo Principal:**
1. Usuario ingresa a dashboard
2. Ve lista de solicitudes (filtrado por rol)
3. Puede filtrar por estado
4. Puede ordenar por fecha
5. Hace clic en una solicitud para ver detalles

**Opciones de Filtro:**
- Por estado: Registrada, Asignada, En Proceso, Resuelta, Cerrada, Rechazada
- Por fecha: Hoy, Esta semana, Este mes, Personalizado
- Por prioridad: Baja, Media, Alta, Urgente

**Postcondiciones:**
- Lista mostrada según criterios
- Usuario puede acceder a detalle de cualquier solicitud

---

### **CU-04: Ver Detalle de Solicitud**

**Actor:** Estudiante, Funcionario, Supervisor, Admin

**Descripción:** El usuario ve todos los detalles de una solicitud específica.

**Precondiciones:**
- La solicitud existe
- El usuario tiene permisos para verla

**Flujo Principal:**
1. Usuario hace clic en una solicitud
2. Se muestra:
   - Código, categoría, descripción
   - Estado actual y responsable
   - Prioridad, fechas
   - Historial completo de cambios
   - Observaciones
   - Solución (si existe)
3. Usuario puede ver documentos adjuntos

**Postcondiciones:**
- Detalles mostrados correctamente
- Usuario puede tomar acciones según su rol

---

### **CU-05: Atender Solicitud**

**Actor:** Funcionario

**Descripción:** Un funcionario asignado atiende una solicitud y actualiza su estado.

**Precondiciones:**
- La solicitud está asignada al funcionario
- La solicitud no está cerrada

**Flujo Principal:**
1. Funcionario abre detalle de solicitud
2. Hace clic en "Cambiar Estado"
3. Selecciona nuevo estado válido
4. Escribe motivo del cambio
5. Hace clic en "Confirmar"
6. Sistema registra el cambio
7. Se notifica al estudiante

**Estados Permitidos:**
- De "Registrada" → "Asignada"
- De "Asignada" → "En Proceso"
- De "En Proceso" → "Resuelta" o "Rechazada"
- De "Resuelta" → "Cerrada"

**Postcondiciones:**
- Estado actualizado
- Entrada en HistorialCambios
- Estudiante notificado

---

### **CU-06: Registrar Solución**

**Actor:** Funcionario

**Descripción:** El funcionario registra la solución aplicada a una solicitud.

**Precondiciones:**
- La solicitud está en estado "En Proceso" o "Resuelta"
- El funcionario es responsable

**Flujo Principal:**
1. Funcionario hace clic en "Registrar Solución"
2. Escribe descripción de la solución
3. Puede adjuntar documentos
4. Hace clic en "Guardar"
5. Sistema registra la solución
6. Estudiante es notificado

**Validaciones:**
- Descripción no vacía
- Mínimo 20 caracteres

**Postcondiciones:**
- Solución registrada
- Visible para el estudiante
- Entrada en HistorialCambios

---

### **CU-07: Ver Reportes**

**Actor:** Supervisor, Admin

**Descripción:** Supervisor ve estadísticas y reportes del sistema.

**Precondiciones:**
- Usuario autenticado como Supervisor o Admin

**Flujo Principal:**
1. Usuario hace clic en "Reportes"
2. Ve dashboard con:
   - Total de solicitudes
   - Desglose por estado
   - Desglose por prioridad
   - Solicitudes por categoría
   - Tiempo promedio de resolución
3. Puede filtrar por fecha
4. Puede exportar a PDF/Excel

**Postcondiciones:**
- Reportes mostrados
- Datos actualizados en tiempo real

---

### **CU-08: Gestionar Usuarios**

**Actor:** Admin

**Descripción:** Admin crea y administra usuarios del sistema.

**Precondiciones:**
- Usuario autenticado como Admin

**Flujo Principal:**
1. Admin va a "Administración → Usuarios"
2. Ve lista de usuarios
3. Puede:
   - Crear nuevo usuario (email, nombre, rol)
   - Editar rol de usuario
   - Activar/Desactivar usuario
4. Se registra cada acción en auditoría

**Validaciones:**
- Email único
- Email válido
- Rol válido

**Postcondiciones:**
- Usuario creado o modificado
- Auditoría registrada

---

### **CU-09: Gestionar Categorías**

**Actor:** Admin

**Descripción:** Admin administra las categorías de solicitudes.

**Precondiciones:**
- Usuario autenticado como Admin

**Flujo Principal:**
1. Admin va a "Administración → Categorías"
2. Ve lista de categorías
3. Puede:
   - Crear nueva categoría
   - Editar categoría
   - Activar/Desactivar

**Validaciones:**
- Código único
- Nombre único
- Código mínimo 3 caracteres

**Postcondiciones:**
- Categoría creada o modificada
- Cambios reflejados en formulario de nuevas solicitudes

---

## Relaciones entre Casos de Uso

| De | A | Tipo | Descripción |
|----|----|------|-------------|
| CU-01 | CU-02,03,04 | Include | Todo usuario autenticado puede ver solicitudes |
| CU-02 | CU-01 | Include | Requisito: estar autenticado |
| CU-04 | CU-05,06 | Extend | Funcionario puede atender desde detalles |
| CU-05 | CU-04 | Include | Debe registrar historial |
| CU-06 | CU-04 | Include | Debe registrar historial |

