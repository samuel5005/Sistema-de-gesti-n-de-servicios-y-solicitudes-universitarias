# Guía de Instalación y Configuración

## 📋 Requisitos Previos

- Node.js 18+ 
- npm o yarn
- PostgreSQL 12+ (con servidor ejecutándose)
- Git

## 🚀 Instalación Rápida

### 1. Base de Datos

```bash
# Crear base de datos en PostgreSQL
createdb sistema_solicitudes
```

### 2. Backend

```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Editar .env con tus configuraciones
# Particularmente: DATABASE_URL debe apuntar a tu BD PostgreSQL

# Generar cliente Prisma
npm run db:generate

# Ejecutar migraciones
npm run db:migrate

# Ejecutar seed (datos iniciales)
npm run db:seed

# Iniciar servidor de desarrollo
npm run dev
```

### 3. Frontend

```bash
# En otra terminal
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

## 🔑 Credenciales de Prueba

Después de ejecutar el seed, puedes usar:

**Admin:**
- Email: `admin@universidad.edu`
- Contraseña: `Admin123!`

**Estudiante:**
- Email: `estudiante1@universidad.edu`
- Contraseña: `Estudiante123!`

**Funcionario:**
- Email: `funcionario1@universidad.edu`
- Contraseña: `Funcionario123!`

**Supervisor:**
- Email: `supervisor@universidad.edu`
- Contraseña: `Supervisor123!`

## 📍 URLs de Acceso

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001
- **API Health:** http://localhost:3001/health

## 🗄️ Gestión de Base de Datos

### Ver datos en Prisma Studio
```bash
cd backend
npm run db:studio
```

### Crear nueva migración
```bash
cd backend
npm run db:migrate -- --name nombre_migracion
```

### Reset completo de BD
```bash
cd backend
npx prisma migrate reset
```

## 🧪 Testing

### Backend
```bash
cd backend
npm run test
npm run test:watch
```

### Frontend
```bash
cd frontend
npm run test
```

## 📦 Build para Producción

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
# Los archivos compilados estarán en dist/
```

## 🐛 Solución de Problemas

### Error de conexión a BD
- Verifica que PostgreSQL esté corriendo
- Verifica la URL de BD en .env
- Revisa credenciales de PostgreSQL

### Puerto 3000 o 3001 ocupado
```bash
# Windows - buscar proceso en puerto
netstat -ano | findstr :3001

# macOS/Linux
lsof -i :3001
```

### Problemas con Prisma
```bash
cd backend
npx prisma generate
npx prisma migrate resolve --rolled-back nombre_migracion
```

## 📚 Documentación Adicional

Ver carpeta `docs/` para:
- `requisitos/` - Especificación de requisitos
- `analisis/` - Análisis y diagramas UML
- `diseño/` - Arquitectura y diseño del sistema
- `pruebas/` - Casos y resultados de pruebas

## 🔄 Flujo de Trabajo Típico

1. Crear rama para tu feature: `git checkout -b feature/mi-feature`
2. Hacer cambios y commits
3. Crear pull request
4. Esperar review y merge

## 📝 Notas Importantes

- Las migraciones de BD se ejecutan automáticamente en desarrollo
- El seed crea datos de prueba y se puede ejecutar múltiples veces
- Los archivos `.env` NO deben commitirse al repositorio
- Usar siempre `npm run dev` para desarrollo
