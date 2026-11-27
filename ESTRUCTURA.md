# Estructura del Proyecto

## 📂 Árbol de Directorios

```
Sistema de gestión de servicios y solicitudes universitarias/
├── 📄 README.md                          # Descripción general del proyecto
├── 📄 INSTALACION.md                     # Guía de instalación
├── 📄 PLAN_EJECUCION.md                  # Plan de trabajo y fases
├── 📄 ESTRUCTURA.md                      # Este archivo
├── 📄 .gitignore                         # Configuración de Git
│
├── 📁 docs/                              # Documentación del proyecto
│   ├── 📁 requisitos/
│   │   ├── 📄 REQUISITOS_FUNCIONALES.md  # RF01-RF11 detallados
│   │   └── 📄 REGLAS_NEGOCIO.md         # RN01-RN20 detalladas
│   │
│   ├── 📁 analisis/
│   │   └── 📄 MODELO_ENTIDAD_RELACION.md # MER y relaciones
│   │
│   ├── 📁 diseño/                        # (Por llenar en Fase 2)
│   │   ├── diagrama-arquitectura.md
│   │   ├── diagrama-clases.md
│   │   └── patrones-diseño.md
│   │
│   └── 📁 pruebas/                       # (Por llenar en Fase 5)
│       ├── casos-prueba.md
│       └── resultados.md
│
├── 📁 backend/                           # API REST
│   ├── 📄 package.json                   # Dependencias Node
│   ├── 📄 tsconfig.json                  # Configuración TypeScript
│   ├── 📄 .env.example                   # Variables de entorno ejemplo
│   │
│   ├── 📁 src/
│   │   ├── 📄 index.ts                   # Entrada de la aplicación
│   │   │
│   │   ├── 📁 config/
│   │   │   ├── env.ts                    # Configuración de ambiente
│   │   │   └── database.ts               # Conexión Prisma
│   │   │
│   │   ├── 📁 middleware/
│   │   │   └── autenticacion.ts          # JWT middleware
│   │   │
│   │   ├── 📁 utils/
│   │   │   ├── jwt.ts                    # Funciones JWT
│   │   │   └── password.ts               # Funciones de contraseña
│   │   │
│   │   ├── 📁 services/                  # Lógica de negocio
│   │   │   ├── autenticacion.ts          # Login, registro, perfil
│   │   │   └── solicitudes.ts            # CRUD solicitudes
│   │   │
│   │   ├── 📁 controllers/               # Manejadores de rutas
│   │   │   ├── autenticacion.ts
│   │   │   └── solicitudes.ts
│   │   │
│   │   ├── 📁 routes/                    # (Por implementar)
│   │   │   └── index.ts
│   │   │
│   │   ├── 📁 models/                    # (Por implementar)
│   │   │   └── types.ts
│   │   │
│   │   └── 📁 validators/                # (Por implementar)
│   │       └── schemas.ts
│   │
│   ├── 📁 prisma/
│   │   ├── schema.prisma                 # Esquema de BD
│   │   └── seed.ts                       # Datos iniciales
│   │
│   └── 📁 dist/                          # (Build output)
│
├── 📁 frontend/                          # Aplicación React
│   ├── 📄 package.json                   # Dependencias Node
│   ├── 📄 tsconfig.json                  # Configuración TypeScript
│   ├── 📄 vite.config.ts                 # Configuración Vite
│   ├── 📄 index.html                     # HTML principal
│   │
│   ├── 📁 src/
│   │   ├── 📄 main.tsx                   # Punto de entrada
│   │   ├── 📄 App.tsx                    # Componente raíz
│   │   ├── 📄 App.css                    # Estilos globales
│   │   ├── 📄 index.css                  # Estilos base
│   │   │
│   │   ├── 📁 pages/                     # Páginas de la aplicación
│   │   │   ├── Login.tsx                 # Inicio de sesión
│   │   │   ├── Registrar.tsx             # Registro de usuario
│   │   │   ├── Dashboard.tsx             # Panel principal
│   │   │   ├── Auth.module.css           # Estilos login/registro
│   │   │   └── Dashboard.module.css      # Estilos dashboard
│   │   │
│   │   ├── 📁 components/                # Componentes reutilizables
│   │   │   ├── Navbar.tsx                # (Por implementar)
│   │   │   ├── Sidebar.tsx               # (Por implementar)
│   │   │   ├── SolicitudForm.tsx         # (Por implementar)
│   │   │   └── Tabla.tsx                 # (Por implementar)
│   │   │
│   │   ├── 📁 hooks/                     # Custom hooks
│   │   │   └── useAuth.ts                # Hook de autenticación
│   │   │
│   │   ├── 📁 services/                  # Servicios API
│   │   │   └── api.ts                    # Cliente HTTP (Axios)
│   │   │
│   │   ├── 📁 stores/                    # Estado global
│   │   │   └── AuthContext.tsx           # Contexto de auth
│   │   │
│   │   ├── 📁 types/                     # Tipos TypeScript
│   │   │   ├── solicitud.ts              # (Por implementar)
│   │   │   └── usuario.ts                # (Por implementar)
│   │   │
│   │   └── 📁 utils/                     # Utilidades
│   │       ├── formateo.ts               # (Por implementar)
│   │       └── validacion.ts             # (Por implementar)
│   │
│   ├── 📁 public/                        # Archivos estáticos
│   │   └── vite.svg
│   │
│   └── 📁 dist/                          # (Build output)

```

## 🔑 Archivos Clave

### Backend

| Archivo | Propósito |
|---------|-----------|
| `src/index.ts` | Configuración del servidor Express |
| `src/config/database.ts` | Cliente Prisma y conexión BD |
| `src/middleware/autenticacion.ts` | Validación de JWT y permisos |
| `src/services/autenticacion.ts` | Lógica de login/registro |
| `src/services/solicitudes.ts` | Lógica de CRUD solicitudes |
| `prisma/schema.prisma` | Definición de modelos de BD |
| `prisma/seed.ts` | Datos iniciales para testing |

### Frontend

| Archivo | Propósito |
|---------|-----------|
| `src/main.tsx` | Punto de entrada de React |
| `src/App.tsx` | Componente raíz y rutas |
| `src/stores/AuthContext.tsx` | Proveedor de contexto de auth |
| `src/hooks/useAuth.ts` | Hook para acceder al contexto |
| `src/services/api.ts` | Cliente HTTP con Axios |
| `src/pages/Login.tsx` | Formulario de inicio de sesión |
| `src/pages/Dashboard.tsx` | Panel principal |

## 🏗️ Arquitectura

```
┌──────────────────────────────────────────────────────────────┐
│                      Navegador (Usuario)                      │
└────────────────────────┬─────────────────────────────────────┘
                         │
                 ┌───────▼────────┐
                 │   Frontend     │
                 │ React + Vite   │
                 │  (puerto 3000) │
                 └───────┬────────┘
                         │ HTTP/REST
                 ┌───────▼────────────────┐
                 │   Backend API          │
                 │ Express + TypeScript   │
                 │  (puerto 3001)         │
                 └───────┬────────────────┘
                         │ SQL/Prisma
                 ┌───────▼────────┐
                 │   PostgreSQL   │
                 │   Base de Datos│
                 └────────────────┘
```

## 📋 Capas de la Aplicación

### Backend - Capas
```
Rutas (Express Router)
    ↓
Controladores (Request/Response)
    ↓
Servicios (Lógica de Negocio)
    ↓
Prisma ORM (Acceso a Datos)
    ↓
PostgreSQL (Persistencia)
```

### Frontend - Capas
```
Páginas (Vistas)
    ↓
Componentes (UI Reutilizables)
    ↓
Contexto/Hooks (Estado Global)
    ↓
Servicios (API Client)
    ↓
Backend API
```

## 🗄️ Entidades de Base de Datos

```
Usuario (8 campos)
├─ id, email, nombre, apellido, rol, etc.
└─ Relación: Rol, Solicitud (solicitante/responsable)

Rol
├─ ADMIN, ESTUDIANTE, FUNCIONARIO, SUPERVISOR
└─ Relación: Usuario

Solicitud (13 campos)
├─ id, codigo, estado, prioridad, descripción, etc.
└─ Relación: Usuario, Categoría, HistorialCambios, etc.

Categoría
├─ codigo, nombre, descripción, activo
└─ Relación: Solicitud

HistorialCambios
├─ Seguimiento de cambios en solicitudes
└─ Relación: Solicitud, Usuario

Observación
├─ Comentarios sobre solicitudes
└─ Relación: Solicitud, Usuario

Notificación
├─ Avisos del sistema
└─ Relación: Usuario, Solicitud

Archivo
├─ Documentos adjuntos
└─ Relación: Solicitud, Usuario
```

## 🔐 Flujo de Autenticación

```
1. Usuario ingresa credenciales
        ↓
2. Backend valida en BD
        ↓
3. Genera JWT token
        ↓
4. Frontend almacena en localStorage
        ↓
5. Incluye token en headers de requests
        ↓
6. Backend valida JWT en cada request
        ↓
7. Autoriza según rol
```

## 📦 Dependencias Principales

### Backend
- **Express** - Framework web
- **Prisma** - ORM para PostgreSQL
- **TypeScript** - Tipado estático
- **jsonwebtoken** - Autenticación JWT
- **bcryptjs** - Hash de contraseñas
- **dotenv** - Variables de entorno

### Frontend
- **React** - Librería UI
- **Vite** - Build tool
- **React Router** - Enrutamiento
- **Axios** - Cliente HTTP
- **TypeScript** - Tipado estático

## 🚀 Scripts Útiles

### Backend
```bash
npm run dev          # Desarrollo con ts-node-dev
npm run build        # Compilar TypeScript
npm run start        # Ejecutar build compilado
npm run db:migrate   # Ejecutar migraciones
npm run db:seed      # Cargar datos iniciales
npm run db:studio    # Prisma Studio GUI
npm run test         # Ejecutar tests
npm run lint         # Validar código
```

### Frontend
```bash
npm run dev          # Servidor de desarrollo Vite
npm run build        # Build para producción
npm run preview      # Ver build compilado
npm run test         # Ejecutar tests
npm run lint         # Validar código
```
