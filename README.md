# Sistema de Gestión de Servicios y Solicitudes Universitarias

## 📋 Descripción

Sistema integral para centralizar la gestión de solicitudes de servicios en una institución universitaria. Permite a estudiantes registrar solicitudes, a funcionarios atenderlas y a supervisores generar reportes, todo a través de una plataforma web moderna.

## 🎯 Objetivos

- Centralizar la gestión de solicitudes de múltiples canales
- Mejorar los tiempos de respuesta
- Mantener un histórico completo de cambios
- Proporcionar reportes y estadísticas en tiempo real
- Garantizar seguridad y control de acceso por roles

## 👥 Actores del Sistema

| Actor | Responsabilidades |
|-------|-------------------|
| **Administrador** | Gestión de usuarios, roles, categorías y parámetros del sistema |
| **Estudiante** | Registrar solicitudes y consultar sus propios casos |
| **Funcionario** | Atender solicitudes asignadas, actualizar estados y registrar observaciones |
| **Supervisor** | Consultar indicadores, reportes y estado general de solicitudes |

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────┐
│          Frontend (React + TypeScript)           │
│         Responsive Web Application               │
└──────────────┬──────────────────────────────────┘
               │
      ┌────────▼────────┐
      │   REST API      │
      │  (Express.js)   │
      └────────┬────────┘
               │
      ┌────────▼─────────────────────────┐
      │  Business Logic & Services       │
      │  - Authentication (JWT)          │
      │  - Authorization (Roles)         │
      │  - Domain Logic                  │
      └────────┬─────────────────────────┘
               │
      ┌────────▼────────────────────┐
      │   Database (PostgreSQL)     │
      │   with Prisma ORM           │
      └─────────────────────────────┘
```

## 📦 Tecnologías

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Lenguaje**: TypeScript
- **Base de Datos**: PostgreSQL
- **ORM**: Prisma
- **Autenticación**: JWT (JSON Web Tokens)
- **Validación**: Joi/Zod

### Frontend
- **Framework**: React 18+
- **Lenguaje**: TypeScript
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **UI Components**: Componentes personalizados
- **State Management**: React Context/Redux

### DevOps & Herramientas
- **Control de Versiones**: Git
- **Linting**: ESLint
- **Formatting**: Prettier
- **Testing**: Jest + Supertest

## 🗄️ Módulos Obligatorios

1. **Gestión de Usuarios** - Registro, consulta, edición y asignación de roles
2. **Gestión de Categorías** - Administración de tipos de servicios
3. **Registro de Solicitudes** - Creación con descripción, categoría y prioridad
4. **Asignación y Atención** - Asignación de responsables y actualización de estados
5. **Seguimiento e Historial** - Consulta de movimientos y cambios de estado
6. **Notificaciones** - Avisos internos de eventos relevantes
7. **Reportes y Estadísticas** - Consultas por diversos criterios

## 🔄 Ciclo de Vida de Solicitudes

```
REGISTRADA → ASIGNADA → EN PROCESO → RESUELTA → CERRADA

Estados adicionales:
- RECHAZADA (con condiciones definidas)
- REABIERTA (con autorización)
```

## 📋 Requisitos Mínimos de una Solicitud

- Código/Número único
- Fecha de registro
- Solicitante (usuario)
- Categoría
- Descripción
- Prioridad (Baja, Media, Alta, Urgente)
- Responsable asignado
- Estado actual
- Observaciones
- Historial de cambios

## 🛡️ Requisitos No Funcionales

| Requisito | Descripción |
|-----------|-------------|
| **Seguridad** | Contraseñas seguras, permisos gestionados, JWT para autenticación |
| **Usabilidad** | Interfaces intuitivas, tareas frecuentes sencillas |
| **Integridad** | Consistencia de datos relacionados |
| **Disponibilidad** | Servicio accesible en periodos definidos |
| **Mantenibilidad** | Código modular y bien documentado |
| **Rendimiento** | Consultas habituales en tiempos razonables |

## 📁 Estructura del Proyecto

```
proyecto/
├── docs/                          # Documentación
│   ├── requisitos/               # Especificación de requisitos
│   ├── analisis/                 # Análisis y diagramas
│   ├── diseño/                   # Diseño de arquitectura
│   └── pruebas/                  # Casos y resultados de prueba
├── backend/                       # API REST
│   ├── src/
│   │   ├── models/               # Definiciones de modelos
│   │   ├── controllers/          # Controladores
│   │   ├── routes/               # Rutas de la API
│   │   ├── middleware/           # Middleware (autenticación, etc)
│   │   ├── services/             # Lógica de negocio
│   │   ├── utils/                # Utilidades
│   │   └── config/               # Configuración
│   ├── prisma/                   # Esquema y migraciones
│   ├── package.json
│   └── tsconfig.json
├── frontend/                      # Aplicación web
│   ├── src/
│   │   ├── components/           # Componentes reutilizables
│   │   ├── pages/                # Páginas de la aplicación
│   │   ├── hooks/                # Custom hooks
│   │   ├── services/             # Servicios API
│   │   ├── stores/               # Estado global
│   │   ├── types/                # Tipos TypeScript
│   │   └── App.tsx
│   ├── public/                   # Archivos estáticos
│   ├── package.json
│   └── vite.config.ts
└── .gitignore
```

## 🚀 Instalación y Uso

### Backend

```bash
cd backend
npm install
# Configurar variables de entorno en .env
npm run migrate  # Ejecutar migraciones
npm run dev      # Iniciar servidor de desarrollo
```

### Frontend

```bash
cd frontend
npm install
npm run dev      # Iniciar servidor de desarrollo
```

## 📊 Requisitos Funcionales

| Código | Descripción |
|--------|-------------|
| RF01 | Permitir inicio de sesión y controlar acceso según rol |
| RF02 | Permitir administrador gestionar usuarios y roles |
| RF03 | Permitir gestionar categorías de solicitudes |
| RF04 | Permitir estudiante registrar solicitud |
| RF05 | Permitir estudiante consultar sus solicitudes |
| RF06 | Permitir funcionario consultar solicitudes asignadas |
| RF07 | Permitir actualizar estado respetando reglas |
| RF08 | Permitir registrar observaciones y solución |
| RF09 | Conservar y consultar historial de cambios |
| RF10 | Generar notificaciones internas |
| RF11 | Generar reportes y estadísticas |

## 🧪 Testing

```bash
# Backend
npm run test

# Frontend
npm run test
```

## 📝 Licencia

Proyecto educativo - Ingeniería de Software

## 👨‍💼 Autor

Samuel Quesada
Fecha: 27 de Noviembre de 2026
