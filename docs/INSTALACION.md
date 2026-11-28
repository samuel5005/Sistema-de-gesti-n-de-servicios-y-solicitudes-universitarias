# Instalación del Sistema

## Requisitos Previos

```
✅ Node.js 20.x o superior
✅ npm 10.x o superior
✅ Git instalado
✅ PostgreSQL 15 o superior (o Docker instalado)
✅ Editor de código (VS Code recomendado)
```

## Pasos de Instalación

### **1. Clonar el Repositorio**

```bash
git clone https://github.com/samuel5005/Sistema-de-gestion-de-servicios-y-solicitudes-universitarias.git
cd Sistema-de-gestion-de-servicios-y-solicitudes-universitarias
```

### **2. Instalar Dependencias del Backend**

```bash
cd backend
npm install
```

### **3. Instalar y Configurar PostgreSQL**

#### **Opción A: Con Docker (Recomendado)**

```bash
# En la raíz del proyecto
docker-compose up -d

# Verificar que PostgreSQL está corriendo
docker ps
```

#### **Opción B: Instalación Local**

**Windows:** Descargar desde [postgresql.org](https://www.postgresql.org/download/windows/)

**Mac:** `brew install postgresql@15`

**Linux:** `sudo apt-get install postgresql-15`

Luego crear la base de datos:

```bash
psql -U postgres
CREATE DATABASE sistema_solicitudes;
CREATE USER usuario WITH PASSWORD 'contraseña_segura';
ALTER ROLE usuario SET client_encoding TO 'utf8';
ALTER ROLE usuario SET default_transaction_isolation TO 'read committed';
GRANT ALL PRIVILEGES ON DATABASE sistema_solicitudes TO usuario;
\q
```

### **4. Configurar Variables de Entorno (Backend)**

Crear archivo `.env` en la carpeta `backend/`:

```bash
DATABASE_URL=postgresql://usuario:contraseña_segura@localhost:5432/sistema_solicitudes
JWT_SECRET=tu_secreto_aqui_cambiar_en_produccion
JWT_EXPIRES_IN=7d
PORT=3001
NODE_ENV=development
```

**Nota:** Cambiar `contraseña_segura` por una contraseña real en producción.

### **5. Instalar pg para PostgreSQL**

```bash
cd backend
npm install pg
```

### **6. Ejecutar Migraciones de Base de Datos**

```bash
npx prisma migrate dev --name init
npx prisma db seed
```

### **7. Iniciar el Backend**

```bash
npm run dev
```

**Esperado:** Backend escuchando en `http://localhost:3001`

### **8. Instalar Dependencias del Frontend (Nueva Terminal)**

```bash
cd ../frontend
npm install
```

### **9. Iniciar el Frontend**

```bash
npm run dev
```

**Esperado:** Frontend disponible en `http://localhost:3000`

---

## Credenciales de Prueba

```
ADMIN:
  Email: admin@uni.edu
  Password: Admin123!

FUNCIONARIO:
  Email: funcionario@uni.edu
  Password: Func123!

ESTUDIANTE:
  Email: estudiante@uni.edu
  Password: Est123!

SUPERVISOR:
  Email: supervisor@uni.edu
  Password: Sup123!
```

---

## Verificación de Instalación

### **PostgreSQL:**
```bash
# Conectar a la base de datos
psql -U usuario -d sistema_solicitudes -h localhost

# Ver todas las tablas
\dt

# Salir
\q
```

### **Backend:**
- ✅ Navega a `http://localhost:3001` - Deberías ver respuesta JSON
- ✅ Las migraciones de Prisma se ejecutaron exitosamente

### **Frontend:**
- ✅ Navega a `http://localhost:3000` - Deberías ver página de login
- ✅ Intenta login con credenciales de prueba

---

## Solución de Problemas

### **Error: "Port 3000/3001 already in use"**
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

### **Error: "Prisma not found"**
```bash
cd backend
npm install
```

### **Error de conexión a PostgreSQL**
```bash
# Verificar que PostgreSQL está corriendo
# Con Docker
docker ps
docker logs sistema_db

# Localmente
psql -U usuario -d sistema_solicitudes -h localhost
```

### **Error en migraciones**
```bash
cd backend
# Resetear la base de datos (elimina todos los datos)
npx prisma migrate reset

# O ejecutar nuevamente
npx prisma migrate dev --name init
npx prisma db seed
```

### **Error: "pg not installed"**
```bash
cd backend
npm install pg
```

---

## Próximos Pasos

1. Leer [README.md](README.md) para entender el proyecto
2. Consultar [REQUISITOS_FUNCIONALES.md](requisitos/REQUISITOS_FUNCIONALES.md) para usar el sistema
3. Ver [INDEX.md](INDEX.md) para toda la documentación
