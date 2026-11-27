# Prototipos y Bocetos de Interfaces

## 1. Prototipo Login

### Descripción
Interfaz de autenticación simple y segura para todos los usuarios.

### Boceto ASCII

```
┌─────────────────────────────────────────────────────────┐
│                                                           │
│                                                           │
│         SISTEMA DE SOLICITUDES UNIVERSITARIAS            │
│                                                           │
│         ┌────────────────────────────────────┐           │
│         │      INICIAR SESIÓN                 │           │
│         ├────────────────────────────────────┤           │
│         │                                    │           │
│         │ Email:        [________________]   │           │
│         │                                    │           │
│         │ Contraseña:   [________________]   │           │
│         │                 [👁 Mostrar]      │           │
│         │                                    │           │
│         │ [ Recordarme ]     [ Ayuda ]       │           │
│         │                                    │           │
│         │   [   INICIAR SESIÓN   ]           │           │
│         │                                    │           │
│         │  ¿No tienes cuenta? Regístrate     │           │
│         └────────────────────────────────────┘           │
│                                                           │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

### Características
- Input de email con validación
- Input de contraseña con toggle de visibilidad
- Botón "Recordarme" (opcional)
- Link "¿No tienes cuenta?" → Registrar
- Link "Ayuda" → Recuperar contraseña
- Respuesta inmediata a credenciales inválidas

### Colores
- Fondo: Gradiente azul-púrpura
- Card: Blanco con sombra
- Botón: Azul #667eea
- Error: Rojo #c62828

---

## 2. Prototipo Dashboard (Estudiante)

### Descripción
Vista principal mostrando solicitudes personales.

### Boceto ASCII

```
┌────────────────────────────────────────────────────────────┐
│ SISTEMA DE SOLICITUDES                   Juan Pérez [⋯]   │
│ ✕ Cerrar Sesión                                           │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ [+ Nueva Solicitud]  [📊 Reportes]                        │
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ MIS SOLICITUDES                                  [Filter]│
│ ├──────────────────────────────────────────────────────┤  │
│ │ Estado: [Todos ▼]                                  │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │ Código │ Categoría │ Estado │ Prioridad │ Fecha │ ⋯  │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │ SOL-01 │ Académico │ [🟡 En Proceso] │ Media │ │ Ver  │  │
│ │ SOL-02 │ Técnico   │ [🟢 Resuelta]   │ Alta  │ │ Ver  │  │
│ │ SOL-03 │ Trámite   │ [🔵 Registrada] │ Baja  │ │ Ver  │  │
│ │ SOL-04 │ Académico │ [⚫ Cerrada]    │ Media │ │ Ver  │  │
│ │ SOL-05 │ Técnico   │ [🔴 Rechazada] │ Baja  │ │ Ver  │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │ Página 1 de 2  [< Anterior] [Siguiente >]           │  │
│ └──────────────────────────────────────────────────────┘  │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

### Características
- Nombre de usuario en header
- Botón "Nueva Solicitud" destacado
- Botón "Reportes" (si es supervisor)
- Tabla responsive
- Filtro por estado
- Colores distintivos por estado
- Paginación
- Botón "Ver" para cada solicitud

### Estados Visuales
- 🟢 Verde: Resuelta
- 🟡 Naranja: En Proceso / Asignada
- 🔵 Azul: Registrada
- ⚫ Gris: Cerrada
- 🔴 Rojo: Rechazada

---

## 3. Prototipo Nueva Solicitud

### Descripción
Formulario para crear nueva solicitud.

### Boceto ASCII

```
┌────────────────────────────────────────────────────────────┐
│ [← Volver]  NUEVA SOLICITUD                               │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ CREAR SOLICITUD                                     │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │                                                      │  │
│ │ Categoría:  [Académico        ▼]  *                │  │
│ │             Opciones:                               │  │
│ │             • Académico                             │  │
│ │             • Técnico                               │  │
│ │             • Trámite administrativo                │  │
│ │             • Biblioteca                            │  │
│ │             • Otro                                  │  │
│ │                                                      │  │
│ │ Descripción:                                        │  │
│ │ ┌───────────────────────────────────────────────┐   │  │
│ │ │ Describa su solicitud con detalle...        │   │  │
│ │ │                                               │   │  │
│ │ │ Mínimo 10 caracteres.                        │   │  │
│ │ │                                               │   │  │
│ │ └───────────────────────────────────────────────┘   │  │
│ │ (45/1000)  *                                        │  │
│ │                                                      │  │
│ │ Prioridad:  ◉ Baja   ○ Media   ○ Alta   ○ Urgente │  │
│ │                                                      │  │
│ │ [ Cancelar ]              [ Enviar Solicitud ]      │  │
│ │                                                      │  │
│ └──────────────────────────────────────────────────────┘  │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

### Características
- Selector dropdown para categoría
- Campo textarea para descripción
- Contador de caracteres
- Radio buttons para prioridad
- Botones Cancelar y Enviar
- Validaciones en tiempo real
- Indicador de campos requeridos (*)

---

## 4. Prototipo Detalle de Solicitud

### Descripción
Vista completa de una solicitud con todas sus interacciones.

### Boceto ASCII

```
┌────────────────────────────────────────────────────────────┐
│ [← Volver]  DETALLE DE SOLICITUD                          │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ INFORMACIÓN GENERAL                                 │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │ Código: SOL-2024-001                                │  │
│ │ Estado: [🟡 EN_PROCESO]                             │  │
│ │ Prioridad: Media                                    │  │
│ │ Categoría: Académico                                │  │
│ │ Solicitante: Juan Pérez (juan@uni.edu)             │  │
│ │ Responsable: María González (maria@uni.edu)        │  │
│ │ Fecha Registrada: 20/11/2024 10:30                 │  │
│ │ Fecha Actualización: 25/11/2024 14:45              │  │
│ └──────────────────────────────────────────────────────┘  │
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ DESCRIPCIÓN                                         │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │ Necesito un certificado de matrícula actualizado   │  │
│ │ para trámites en el banco. Es urgente.             │  │
│ └──────────────────────────────────────────────────────┘  │
│                                                            │
│ [🔄 Cambiar Estado]  [💾 Registrar Solución]  [📝 Notas] │
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ HISTORIAL DE CAMBIOS                                │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │ 25/11 14:45  María González  EN_PROCESO             │  │
│ │             "Iniciando trámite"                     │  │
│ │                                                      │  │
│ │ 22/11 09:15  Admin           ASIGNADA              │  │
│ │             "Asignado a María"                      │  │
│ │                                                      │  │
│ │ 20/11 10:30  Juan Pérez      REGISTRADA            │  │
│ │             "Creada nueva solicitud"                │  │
│ └──────────────────────────────────────────────────────┘  │
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ OBSERVACIONES Y NOTAS                               │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │ María González (25/11):                             │  │
│ │ "Se contactó con la oficina de registros"          │  │
│ │                                                      │  │
│ │ María González (24/11):                             │  │
│ │ "Documento requiere firma del registrador"         │  │
│ └──────────────────────────────────────────────────────┘  │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

### Características
- Información general destacada
- Descripción clara
- Botones de acciones (cambiar estado, registrar solución)
- Historial cronológico
- Observaciones con usuario y fecha
- Responsive en móvil

---

## 5. Prototipo Panel de Administración

### Descripción
Gestión de usuarios y categorías.

### Boceto ASCII

```
┌────────────────────────────────────────────────────────────┐
│ [← Dashboard]  ADMINISTRACIÓN                              │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ [ USUARIOS ]     [ CATEGORÍAS ]                     │  │
│ └──────────────────────────────────────────────────────┘  │
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ GESTIÓN DE USUARIOS                                 │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │ [+ Nuevo Usuario]  Buscar: [____________] [🔍]     │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │ Email            │ Nombre      │ Rol        │ ⋯     │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │ admin@uni.edu    │ Admin       │ ADMIN      │ [⋯]   │  │
│ │ func1@uni.edu    │ María       │ FUNCIONARIO│ [⋯]   │  │
│ │ func2@uni.edu    │ Carlos      │ FUNCIONARIO│ [⋯]   │  │
│ │ estud1@uni.edu   │ Juan        │ ESTUDIANTE │ [⋯]   │  │
│ │ super@uni.edu    │ Rosa        │ SUPERVISOR │ [⋯]   │  │
│ │                                                      │  │
│ │ [< Anterior]  Página 1 de 2  [Siguiente >]         │  │
│ └──────────────────────────────────────────────────────┘  │
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ GESTIÓN DE CATEGORÍAS                               │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │ [+ Nueva Categoría]                                 │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │ Código │ Nombre           │ Estado │ ⋯              │  │
│ ├──────────────────────────────────────────────────────┤  │
│ │ ACL    │ Académico        │ ✓ Activo   │ [⋯]        │  │
│ │ TEC    │ Técnico          │ ✓ Activo   │ [⋯]        │  │
│ │ TRM    │ Trámite Admin    │ ✓ Activo   │ [⋯]        │  │
│ │ BIB    │ Biblioteca       │ ✓ Activo   │ [⋯]        │  │
│ │ OTR    │ Otro             │ ✗ Inactivo │ [⋯]        │  │
│ └──────────────────────────────────────────────────────┘  │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

### Características
- Tabs para Usuarios y Categorías
- Tabla de usuarios con búsqueda
- Botón "Nuevo Usuario"
- Tabla de categorías
- Estados visuales (Activo/Inactivo)
- Paginación

---

## 6. Prototipo Reportes

### Descripción
Visualización de estadísticas y métricas.

### Boceto ASCII

```
┌────────────────────────────────────────────────────────────┐
│ [← Dashboard]  REPORTES Y ESTADÍSTICAS                     │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ Rango: [Inicio: 01/01 ▼]  [Fin: 31/12 ▼]  [Aplicar]     │
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ ESTADÍSTICAS GENERALES                              │  │
│ ├──────┬──────┬──────┬──────┬──────┬──────┬──────────┤  │
│ │Total │Regis │Asig  │En Pr │Resu  │Rech  │PromRes  │  │
│ │      │trada │nada  │oceso │elta  │azada │(días)   │  │
│ ├──────┼──────┼──────┼──────┼──────┼──────┼──────────┤  │
│ │ 150  │ 18   │ 25   │  52  │ 40   │ 15   │  7.3    │  │
│ └──────┴──────┴──────┴──────┴──────┴──────┴──────────┘  │
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ DISTRIBUCIÓN POR ESTADO                             │  │
│ │                                                      │  │
│ │  █████████░░░░░░░░░░░░░░░░░░  EN_PROCESO (52, 35%) │  │
│ │  ████████░░░░░░░░░░░░░░░░░░░░  RESUELTA (40, 27%)  │  │
│ │  ██████░░░░░░░░░░░░░░░░░░░░░░  ASIGNADA (25, 17%)  │  │
│ │  ████░░░░░░░░░░░░░░░░░░░░░░░░  RECHAZADA (15, 10%)│  │
│ │  ██░░░░░░░░░░░░░░░░░░░░░░░░░░  REGISTRADA (18, 11%)│  │
│ │                                                      │  │
│ └──────────────────────────────────────────────────────┘  │
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ DISTRIBUCIÓN POR PRIORIDAD                          │  │
│ │                                                      │  │
│ │  █████████████░░░░░░░░░░░░░░░  MEDIA (65, 43%)     │  │
│ │  ██████░░░░░░░░░░░░░░░░░░░░░░  BAJA (35, 23%)     │  │
│ │  █████░░░░░░░░░░░░░░░░░░░░░░░  ALTA (40, 27%)     │  │
│ │  ██░░░░░░░░░░░░░░░░░░░░░░░░░░  URGENTE (10, 7%)   │  │
│ │                                                      │  │
│ └──────────────────────────────────────────────────────┘  │
│                                                            │
│ [📊 Descargar PDF]  [📄 Descargar Excel]                 │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

### Características
- Filtro por rango de fechas
- Tabla de estadísticas generales
- Gráficos de barras
- Distribuciones por estado y prioridad
- Botones de descarga (PDF, Excel)
- Datos en tiempo real

---

## 7. Paleta de Colores

```
Primarios:
├─ Azul Principal: #667eea
├─ Púrpura Secundario: #764ba2
└─ Blanco: #FFFFFF

Estados:
├─ Éxito (Verde): #388e3c
├─ Proceso (Naranja): #f57c00
├─ Registrada (Azul): #1976d2
├─ Cerrada (Gris): #616161
├─ Rechazada (Rojo): #c62828
└─ Warning (Amarillo): #fbc02d

Neutros:
├─ Texto Principal: #333333
├─ Texto Secundario: #666666
├─ Fondo Claro: #f5f7fa
├─ Borde: #dddddd
└─ Sombra: rgba(0,0,0,0.1)
```

---

## 8. Tipografía

```
Encabezados:
├─ H1 (Títulos): Segoe UI, 28px, Bold
├─ H2 (Subtítulos): Segoe UI, 20px, Bold
└─ H3 (Labels): Segoe UI, 16px, 600

Body:
├─ Párrafos: Segoe UI, 14px, Regular
├─ Pequeño: Segoe UI, 12px, Regular
└─ Código: Courier New, 12px, Regular

Interactivo:
├─ Botones: Segoe UI, 14px, 600
├─ Links: Segoe UI, 14px, Underline
└─ Placeholders: Segoe UI, 14px, Italic, Gray
```

---

## 9. Componentes Reutilizables

### Botón Primario
```
├─ Color: #667eea
├─ Hover: #5568d3
├─ Padding: 10px 20px
├─ Border Radius: 6px
├─ Font Weight: 600
└─ Transition: 0.3s
```

### Badge de Estado
```
├─ Padding: 4px 12px
├─ Border Radius: 20px
├─ Font Size: 12px
├─ Font Weight: 600
└─ Text Transform: Uppercase
```

### Input Field
```
├─ Border: 1px solid #ddd
├─ Border Radius: 6px
├─ Padding: 10px 15px
├─ Focus Border: #667eea
└─ Min Width: 200px
```

### Tabla
```
├─ Header: Fondo #f9f9f9
├─ Filas: Hover #fafafa
├─ Padding: 15px
├─ Border Bottom: 1px solid #f0f0f0
└─ Font Size: 14px
```

---

## 10. Responsive Design

### Breakpoints
```
Mobile:    < 768px
Tablet:    768px - 1024px
Desktop:   > 1024px
```

### Adaptaciones
```
Mobile:
├─ Font reducido 10%
├─ Padding reducido 50%
├─ Tablas: scroll horizontal
└─ Buttons: 100% width

Tablet:
├─ Font reducido 5%
├─ 2 columnas en grillas
└─ Tablas: responsive

Desktop:
├─ Font normal
└─ 3+ columnas en grillas
```

---

## 11. Flujos de Interacción

### Flujo: Crear Solicitud

```
Login → Dashboard → Click "Nueva Solicitud" 
  ↓
Formulario aparece con validación
  ↓
Usuario completa todos campos
  ↓
Click "Enviar"
  ↓
Backend valida y crea
  ↓
Redirige a detalle con confirmación
  ↓
Admin notificado
```

### Flujo: Cambiar Estado

```
Detalle Solicitud → Click "Cambiar Estado"
  ↓
Modal aparece con estado actual
  ↓
Usuario selecciona nuevo estado
  ↓
Escribe motivo (obligatorio)
  ↓
Click "Confirmar"
  ↓
Backend valida transición
  ↓
Estado actualizado, historial registrado
  ↓
Notificación enviada
```

