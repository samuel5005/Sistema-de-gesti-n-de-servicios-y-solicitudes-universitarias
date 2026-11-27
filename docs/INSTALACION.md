# Instalación del Sistema

## Requisitos Previos

```
✅ Node.js 20.x o superior
✅ npm 10.x o superior
✅ Git instalado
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

### **3. Configurar Variables de Entorno (Backend)**

Crear archivo `.env` en la carpeta `backend/`:

```bash
DATABASE_URL=file:./dev.db
JWT_SECRET=tu_secreto_aqui
JWT_EXPIRES_IN=7d
PORT=3001
```

### **4. Ejecutar Migraciones de Base de Datos**

```bash
npx prisma migrate dev
npx prisma db seed
```

### **5. Iniciar el Backend**

```bash
npm run dev
```

**Esperado:** Backend escuchando en `http://localhost:3001`

### **6. Instalar Dependencias del Frontend (Nueva Terminal)**

```bash
cd ../frontend
npm install
```

### **7. Iniciar el Frontend**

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

### **Backend:**
- ✅ Navega a `http://localhost:3001` - Deberías ver respuesta JSON
- ✅ Base de datos `dev.db` creada en `backend/`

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

### **Error en base de datos**
```bash
cd backend
rm dev.db
npx prisma migrate dev
npx prisma db seed
```

---

## Próximos Pasos

1. Leer [README.md](README.md) para entender el proyecto
2. Consultar [REQUISITOS_FUNCIONALES.md](requisitos/REQUISITOS_FUNCIONALES.md) para usar el sistema
3. Ver [INDEX.md](INDEX.md) para toda la documentación
