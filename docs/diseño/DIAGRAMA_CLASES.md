# Diagrama de Clases UML

## Diagrama Textual de Clases

```
┌──────────────────────────────────────────────────────────────────┐
│                    DIAGRAMA DE CLASES UML                        │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────┐
│        Usuario              │
├─────────────────────────────┤
│ - id: string (PK)           │
│ - email: string (UNIQUE)    │
│ - nombre: string            │
│ - apellido: string          │
│ - passwordHash: string      │
│ - rol: Rol (FK)             │
│ - estado: boolean           │
│ - fechaCreacion: DateTime   │
│ - fechaActualizacion: DateTime
├─────────────────────────────┤
│ + registrar(datos): bool    │
│ + autenticar(pass): Token   │
│ + obtenerPerfil(): Perfil   │
│ + cambiarContraseña(): bool │
│ + desactivar(): bool        │
└─────────────────────────────┘
         │
         │ 1 : *
         ▼
┌─────────────────────────────┐
│        Rol                  │
├─────────────────────────────┤
│ - id: string (PK)           │
│ - nombre: enum              │
│ - descripcion: string       │
│ - permisos: Permission[]    │
├─────────────────────────────┤
│ + obtenerPermisos(): []     │
│ + tienePermiso(): bool      │
└─────────────────────────────┘

┌─────────────────────────────┐
│      Categoria              │
├─────────────────────────────┤
│ - id: string (PK)           │
│ - codigo: string (UNIQUE)   │
│ - nombre: string            │
│ - descripcion: string       │
│ - estado: boolean           │
├─────────────────────────────┤
│ + crear(): Category         │
│ + actualizar(): bool        │
│ + desactivar(): bool        │
└─────────────────────────────┘

┌─────────────────────────────────────────┐
│        Solicitud (Principal)            │
├─────────────────────────────────────────┤
│ - id: string (PK)                       │
│ - codigo: string (UNIQUE)               │
│ - descripcion: string                   │
│ - estado: enum (Registrada, En Proceso, │
│    Resuelta, Cerrada, Rechazada)        │
│ - prioridad: enum (Baja, Media,         │
│    Alta, Urgente)                       │
│ - solicitante: Usuario (FK)             │
│ - responsable: Usuario (FK) [nullable]  │
│ - categoria: Categoria (FK)             │
│ - fechaRegistrada: DateTime             │
│ - fechaActualizacion: DateTime          │
│ - motivo: string [nullable]             │
├─────────────────────────────────────────┤
│ + crear(datos): Solicitud               │
│ + actualizar(datos): bool               │
│ + cambiarEstado(nuevo): bool            │
│ + asignarResponsable(usuario): bool     │
│ + obtenerDetalles(): Details            │
│ + obtenerHistorial(): Change[]          │
│ + registrarSolucion(solucion): bool     │
│ + cerrar(): bool                        │
└─────────────────────────────────────────┘
     │                 │
     │ *           1   │
     ├─────────────────┼─────────────────┐
     │                 │                 │
     ▼                 ▼                 ▼
┌───────────────────┐ ┌──────────────────┐ ┌─────────────────────┐
│ HistorialCambios  │ │ Observacion      │ │ Archivo             │
├───────────────────┤ ├──────────────────┤ ├─────────────────────┤
│ - id: string (PK) │ │ - id: string(PK) │ │ - id: string (PK)   │
│ - solicitud: FK   │ │ - solicitud: FK  │ │ - solicitud: FK     │
│ - usuario: FK     │ │ - usuario: FK    │ │ - usuario: FK       │
│ - tipoChange: str │ │ - contenido: str │ │ - nombre: string    │
│ - valorAnterior   │ │ - visible:bool   │ │ - url: string       │
│ - valorNuevo      │ │ - fecha: DateTime│ │ - tipo: string      │
│ - motivo: string  │ │ - editada: bool  │ │ - size: number      │
│ - fecha: DateTime │ │                  │ │ - fecha: DateTime   │
├───────────────────┤ ├──────────────────┤ ├─────────────────────┤
│ + registrar(): bool│ │ + crear(): bool  │ │ + guardar(): bool   │
│ + obtener(): []   │ │ + editar(): bool │ │ + descargar(): blob │
└───────────────────┘ │ + eliminar(): bool│ │ + obtener(): File   │
                      └──────────────────┘ └─────────────────────┘

┌──────────────────────────────────────┐
│      Notificacion                    │
├──────────────────────────────────────┤
│ - id: string (PK)                    │
│ - usuario: Usuario (FK)              │
│ - solicitud: Solicitud (FK)          │
│ - titulo: string                     │
│ - mensaje: string                    │
│ - tipo: enum (Cambio, Asignacion,    │
│    Solucion, Rechazo)                │
│ - leida: boolean                     │
│ - fecha: DateTime                    │
├──────────────────────────────────────┤
│ + crear(): Notificacion              │
│ + marcarLeida(): bool                │
│ + eliminar(): bool                   │
│ + obtenerPorUsuario(): []            │
└──────────────────────────────────────┘
```

---

## Clases Detalladas

### **Usuario**

```
Atributos:
  - id: UUID (Primary Key, Auto-generated)
  - email: string (Unique, Required, Email format)
  - nombre: string (Required, Max 100 chars)
  - apellido: string (Required, Max 100 chars)
  - passwordHash: string (Required, bcrypt hash)
  - rol: Rol (Foreign Key, Required)
  - estado: boolean (Default: true)
  - fechaCreacion: DateTime (Auto-generated)
  - fechaActualizacion: DateTime (Auto-updated)

Métodos:
  + registrar(email, nombre, apellido, rol): Usuario
    - Valida email único
    - Encripta contraseña
    - Retorna usuario creado
  
  + autenticar(email, password): Token | null
    - Verifica email existe
    - Compara password con hash
    - Genera JWT token si válido
  
  + obtenerPerfil(): Perfil
    - Retorna datos públicos del usuario
    - Excluye passwordHash
  
  + cambiarContraseña(passwordAntigua, passwordNueva): bool
    - Verifica password antigua
    - Encripta nueva password
    - Registra en auditoría
  
  + desactivar(): bool
    - Marca estado como false
    - Invalida tokens existentes
```

### **Solicitud**

```
Atributos:
  - id: UUID (PK)
  - codigo: string (Unique, Format: SOL-YYYY-###)
  - descripcion: string (Required, Min 10, Max 1000)
  - estado: enum
    * REGISTRADA (inicial)
    * ASIGNADA
    * EN_PROCESO
    * RESUELTA
    * RECHAZADA
    * CERRADA
  - prioridad: enum
    * BAJA (default)
    * MEDIA
    * ALTA
    * URGENTE
  - solicitante: FK→Usuario (Required)
  - responsable: FK→Usuario (nullable)
  - categoria: FK→Categoria (Required)
  - fechaRegistrada: DateTime (auto)
  - fechaActualizacion: DateTime (auto)
  - motivo: string (nullable)

Métodos:
  + crear(descripcion, prioridad, categoria): Solicitud
    - Genera código único
    - Valida datos
    - Registra en HistorialCambios
    - Retorna solicitud creada
  
  + cambiarEstado(nuevoEstado, motivo): bool
    - Valida transición permitida
    - Registra en historial
    - Genera notificaciones
    - Retorna true si éxito
  
  + asignarResponsable(usuario): bool
    - Valida usuario existe y es Funcionario
    - Cambia estado a ASIGNADA
    - Notifica funcionario
  
  + registrarSolucion(descripcion, archivos): bool
    - Valida contenido
    - Cambia estado a RESUELTA
    - Notifica solicitante
  
  + cerrar(): bool
    - Solo de RESUELTA
    - Registra cierre
    - Archivo final
```

### **HistorialCambios**

```
Atributos:
  - id: UUID (PK)
  - solicitud: FK→Solicitud (Required)
  - usuario: FK→Usuario (Required)
  - tipoChange: string
    * CREACION
    * CAMBIO_ESTADO
    * ASIGNACION
    * SOLUCION
    * OBSERVACION
  - valorAnterior: string (nullable)
  - valorNuevo: string (nullable)
  - motivo: string (Required)
  - fecha: DateTime (auto)

Métodos:
  + registrar(solicitud, usuario, tipo, anterior, nuevo, motivo): bool
    - Valida datos
    - Crea entrada
    - Retorna true si éxito
  
  + obtener(solicitud): HistorialCambios[]
    - Retorna historial ordenado por fecha desc
  
  + obtenerPorRango(fecha_inicio, fecha_fin): []
    - Filtra por rango de fechas
```

### **Notificacion**

```
Atributos:
  - id: UUID (PK)
  - usuario: FK→Usuario (Required)
  - solicitud: FK→Solicitud (Required)
  - titulo: string (Max 200)
  - mensaje: string (Max 500)
  - tipo: enum
    * CAMBIO_ESTADO
    * ASIGNACION
    * SOLUCION
    * RECHAZO
    * CREACION
  - leida: boolean (default: false)
  - fecha: DateTime (auto)

Métodos:
  + crear(usuario, solicitud, tipo, titulo, mensaje): bool
    - Crea notificación
    - Registra fecha
  
  + marcarLeida(): bool
    - Actualiza leida a true
  
  + obtenerPorUsuario(usuario): Notificacion[]
    - Retorna notificaciones no leídas primero
```

---

## Relaciones y Multiplicidades

| De | A | Tipo | Multiplicidad | Descripción |
|----|---|------|---------------|-------------|
| Usuario | Rol | Many-to-One | * : 1 | Cada usuario tiene un rol |
| Usuario | Solicitud | One-to-Many | 1 : * | Cada usuario crea múltiples solicitudes |
| Usuario | Solicitud (resp) | One-to-Many | 1 : * | Cada usuario atiende múltiples solicitudes |
| Solicitud | Categoria | Many-to-One | * : 1 | Múltiples solicitudes por categoría |
| Solicitud | HistorialCambios | One-to-Many | 1 : * | Una solicitud tiene múltiples cambios |
| Solicitud | Observacion | One-to-Many | 1 : * | Una solicitud tiene múltiples observaciones |
| Solicitud | Archivo | One-to-Many | 1 : * | Una solicitud puede tener múltiples archivos |
| Usuario | Notificacion | One-to-Many | 1 : * | Un usuario recibe múltiples notificaciones |
| Solicitud | Notificacion | One-to-Many | 1 : * | Una solicitud genera múltiples notificaciones |

---

## Herencia y Polimorfismo

### **No hay herencia de clases**, pero sí:

- **Enumeraciones polimórficas:**
  - Rol: ADMIN, FUNCIONARIO, ESTUDIANTE, SUPERVISOR
  - Estado: REGISTRADA, ASIGNADA, EN_PROCESO, RESUELTA, CERRADA, RECHAZADA
  - Prioridad: BAJA, MEDIA, ALTA, URGENTE

- **Polimorfismo en Notificaciones:**
  - Mismo objeto Notificacion, pero comportamiento diferente según tipo
  - Diferentes campos opcionales según tipo

---

## Responsabilidades y Colaboraciones

### **Usuario:**
- **Responsabilidad:** Gestionar identidad, autenticación
- **Colabora con:** Rol, Solicitud, HistorialCambios, Notificacion

### **Solicitud:**
- **Responsabilidad:** Gestionar ciclo de vida de solicitudes
- **Colabora con:** Usuario, Categoria, HistorialCambios, Observacion, Archivo, Notificacion

### **HistorialCambios:**
- **Responsabilidad:** Auditoría y trazabilidad
- **Colabora con:** Solicitud, Usuario

### **Notificacion:**
- **Responsabilidad:** Comunicar cambios a usuarios
- **Colabora con:** Usuario, Solicitud

---

## Restricciones y Validaciones

```
Usuario:
├─ email: debe ser único y válido
├─ nombre/apellido: no vacío, máx 100 caracteres
├─ rol: debe existir en BD
└─ estado: boolean (true/false)

Solicitud:
├─ descripcion: mínimo 10, máximo 1000 caracteres
├─ estado: solo transiciones permitidas
├─ prioridad: uno de los 4 valores enum
├─ solicitante: debe existir usuario
├─ categoria: debe existir y estar activa
└─ responsable: si existe, debe ser FUNCIONARIO

HistorialCambios:
├─ usuario: debe ser quien hace el cambio
├─ tipoChange: valores predefinidos
└─ motivo: no vacío

Notificacion:
├─ usuario: debe existir
├─ solicitud: debe existir
├─ tipo: valores predefinidos
└─ titulo/mensaje: no vacíos
```

