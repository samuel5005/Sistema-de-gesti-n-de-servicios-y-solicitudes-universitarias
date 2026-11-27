# Estructura del Proyecto

## Estructura General de Carpetas

```
Sistema de gestión de servicios y solicitudes universitarias/
│
├─ backend/                                # Servidor Node.js + Express
│  ├─ src/
│  │  ├─ index.ts                          # Punto de entrada
│  │  ├─ controllers/
│  │  │  ├─ autenticacion.ts               # Manejo de login/registro
│  │  │  └─ solicitudes.ts                 # Manejo de solicitudes
│  │  ├─ services/
│  │  │  ├─ autenticacion.ts               # Lógica de autenticación
│  │  │  └─ solicitudes.ts                 # Lógica de solicitudes
│  │  ├─ middleware/
│  │  │  └─ autenticacion.ts               # JWT verificación
│  │  ├─ utils/
│  │  │  ├─ jwt.ts                         # Manejo de tokens
│  │  │  └─ password.ts                    # Hashing de contraseñas
│  │  └─ config/
│  │     ├─ env.ts                         # Variables de entorno
│  │     └─ database.ts                    # Cliente Prisma
│  ├─ prisma/
│  │  ├─ schema.prisma                     # Modelo de base de datos
│  │  ├─ seed.ts                           # Datos iniciales
│  │  └─ migrations/                       # Migraciones de BD
│  ├─ dev.db                               # Base de datos SQLite
│  ├─ package.json                         # Dependencias
│  ├─ .env                                 # Variables de entorno
│  ├─ tsconfig.json                        # Configuración TypeScript
│  └─ .gitignore
│
├─ frontend/                               # Aplicación React + Vite
│  ├─ src/
│  │  ├─ App.tsx                           # Enrutador principal
│  │  ├─ main.tsx                          # Punto de entrada
│  │  ├─ index.css                         # Estilos globales
│  │  ├─ App.css                           # Estilos de App
│  │  ├─ pages/                            # Páginas/componentes principales
│  │  │  ├─ Login.tsx                      # Página de login
│  │  │  ├─ Registrar.tsx                  # Página de registro
│  │  │  ├─ Dashboard.tsx                  # Dashboard principal
│  │  │  ├─ Dashboard.module.css           # Estilos de dashboard
│  │  │  ├─ NuevaSolicitud.tsx             # Crear solicitud
│  │  │  ├─ NuevaSolicitud.module.css      # Estilos
│  │  │  ├─ DetalleSolicitud.tsx           # Ver detalle
│  │  │  ├─ DetalleSolicitud.module.css    # Estilos
│  │  │  ├─ Reportes.tsx                   # Reportes
│  │  │  ├─ Reportes.module.css            # Estilos
│  │  │  ├─ Admin.tsx                      # Panel admin
│  │  │  ├─ Admin.module.css               # Estilos
│  │  │  └─ Auth.module.css                # Estilos de auth
│  │  ├─ stores/
│  │  │  └─ AuthContext.tsx                # Contexto de autenticación
│  │  ├─ hooks/
│  │  │  └─ useAuth.ts                     # Hook personalizado
│  │  └─ services/
│  │     └─ api.ts                         # Cliente HTTP (Axios)
│  ├─ index.html                           # Página HTML raíz
│  ├─ package.json                         # Dependencias
│  ├─ vite.config.ts                       # Configuración Vite
│  ├─ tsconfig.json                        # Configuración TypeScript
│  ├─ tsconfig.node.json                   # Configuración para Vite
│  └─ .gitignore
│
├─ docs/                                   # Documentación completa
│  ├─ README.md                            # Descripción general
│  ├─ INSTALACION.md                       # Guía de instalación
│  ├─ CRONOGRAMA.md                        # Cronograma del proyecto
│  ├─ PLAN_EJECUCION.md                    # Plan de 5 fases
│  ├─ ESTRUCTURA.md                        # Este archivo
│  ├─ DATOS_EQUIPO.md                      # Información del equipo
│  ├─ INDEX.md                             # Índice maestro
│  │
│  ├─ requisitos/
│  │  ├─ REQUISITOS_FUNCIONALES.md         # RF-01 a RF-11
│  │  └─ REGLAS_NEGOCIO.md                 # RN-01 a RN-20
│  │
│  ├─ analisis/
│  │  ├─ HISTORIAS_USUARIO.md              # HU-01 a HU-11
│  │  ├─ CASOS_USO.md                      # CU-01 a CU-09
│  │  ├─ DIAGRAMA_ESTADOS.md               # Estados del sistema
│  │  └─ MODELO_ENTIDAD_RELACION.md        # 8 entidades
│  │
│  ├─ diseño/
│  │  ├─ DIAGRAMA_CLASES.md                # Clases UML
│  │  ├─ PATRONES_DISEÑO.md                # 9 patrones
│  │  └─ PROTOTIPOS_INTERFACES.md          # 7 interfaces
│  │
│  ├─ implementacion/
│  │  └─ CASOS_PRUEBA.md                   # 25 casos de prueba
│  │
│  └─ informe_final/
│     └─ INFORME_FINAL.md                  # Resumen ejecutivo
│
├─ .gitignore                              # Archivos excluidos de git
└─ README.md                               # Descripción raíz

```

---

## Descripción de Carpetas Principales

### **backend/**
Servidor Express.js con lógica de negocio.

**Archivos clave:**
- `src/index.ts` - Inicio del servidor (puerto 3001)
- `prisma/schema.prisma` - Modelo de base de datos
- `src/middleware/autenticacion.ts` - Verificación JWT
- `src/controllers/` - Manejo de solicitudes HTTP

### **frontend/**
Aplicación React con interfaz de usuario.

**Archivos clave:**
- `src/App.tsx` - Enrutamiento principal
- `src/stores/AuthContext.tsx` - Estado global
- `src/pages/` - Componentes de páginas
- `src/services/api.ts` - Comunicación con backend

### **docs/**
Documentación técnica del proyecto.

**Subdirectorios:**
- `requisitos/` - Especificación funcional
- `analisis/` - Análisis y modelado
- `diseño/` - Arquitectura y prototipos
- `implementacion/` - Pruebas y resultados
- `informe_final/` - Resumen ejecutivo

---

## Archivo de Configuración .gitignore

```
# Node
node_modules/
npm-debug.log*
package-lock.json

# IDE
.vscode/
.idea/
*.swp
*.swo

# Sistema
.DS_Store
Thumbs.db

# Entorno
.env
.env.local

# Build
dist/
build/

# Prisma
prisma/migrations/dev.db-journal
dev.db
```

---

## Dependencias Principales

### **Backend**
```json
{
  "dependencies": {
    "express": "4.21.1",
    "typescript": "5.6.3",
    "@prisma/client": "5.21.1",
    "jsonwebtoken": "9.1.2",
    "bcryptjs": "2.4.3"
  },
  "devDependencies": {
    "ts-node": "latest",
    "prisma": "5.21.1"
  }
}
```

### **Frontend**
```json
{
  "dependencies": {
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "react-router-dom": "6.28.0",
    "axios": "1.7.9",
    "typescript": "5.6.3"
  },
  "devDependencies": {
    "vite": "5.4.11",
    "@vitejs/plugin-react": "latest"
  }
}
```

---

## Rutas de la API

### **Autenticación**
```
POST /api/auth/login         - Iniciar sesión
POST /api/auth/register      - Registrar usuario
GET  /api/auth/perfil        - Obtener perfil
```

### **Solicitudes**
```
GET    /api/solicitudes      - Listar solicitudes
POST   /api/solicitudes      - Crear solicitud
GET    /api/solicitudes/:id  - Obtener detalle
PUT    /api/solicitudes/:id  - Actualizar estado
POST   /api/solicitudes/:id/solucion  - Registrar solución
```

### **Admin**
```
GET  /api/usuarios           - Listar usuarios
POST /api/usuarios           - Crear usuario
GET  /api/categorias         - Listar categorías
POST /api/categorias         - Crear categoría
```

---

## Rutas del Frontend

### **Públicas**
```
/login       - Página de login
/registrar   - Página de registro
```

### **Protegidas**
```
/dashboard               - Dashboard principal
/solicitud/nueva         - Crear solicitud
/solicitud/:id           - Detalle de solicitud
/reportes                - Reportes (Supervisor)
/admin                   - Panel admin (Admin)
```

---

## Base de Datos - Tablas

```
Usuario          - Usuarios del sistema
Rol              - Roles (Admin, Funcionario, Estudiante, Supervisor)
Categoria        - Categorías de solicitudes
Solicitud        - Solicitudes de servicio
HistorialCambios - Auditoría de cambios
Observacion      - Notas y comentarios
Notificacion     - Notificaciones del sistema
Archivo          - Documentos adjuntos
```

---

## Proceso de Build y Deployment

### **Backend**
```bash
npm install          # Instalar dependencias
npm run dev          # Desarrollo con ts-node
npm run build        # Compilar TypeScript
npm start            # Ejecutar en producción
```

### **Frontend**
```bash
npm install          # Instalar dependencias
npm run dev          # Desarrollo con Vite
npm run build        # Build para producción
npm run preview      # Ver build en local
```

---

**Documentación Generada:** 27 de Noviembre de 2024  
**Estado:** ✅ COMPLETADO
