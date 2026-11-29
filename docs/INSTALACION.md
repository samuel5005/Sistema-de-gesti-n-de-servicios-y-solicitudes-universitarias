# Instalación y despliegue

El sistema tiene dos partes: el **backend** (Node.js + Express + Prisma) y el **frontend** (React + Vite). La base de datos es **PostgreSQL alojada en Neon**.

## Requisitos

- Node.js 20 o superior y npm 10 o superior
- Git
- Una cuenta gratuita en [Neon](https://neon.tech)

## 1. Crear la base de datos en Neon

1. Entrar a Neon y crear un proyecto nuevo (región sugerida: `AWS US East`).
2. En el panel del proyecto, abrir **Connect** y copiar dos cadenas:
   - **Pooled connection** (el host contiene `-pooler`): será `DATABASE_URL`.
   - **Direct connection** (sin `-pooler`): será `DIRECT_URL`. Prisma la usa para crear las tablas.

## 2. Backend en local

```bash
cd backend
npm install
```

Crear el archivo `backend/.env` a partir de `backend/.env.example` y pegar las cadenas de Neon:

```bash
DATABASE_URL="postgresql://...-pooler.../neondb?sslmode=require"
DIRECT_URL="postgresql://.../neondb?sslmode=require"
JWT_SECRET=un_valor_largo_y_aleatorio_de_al_menos_32_caracteres
JWT_EXPIRATION=24h
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

Crear las tablas y cargar los datos de prueba:

```bash
npx prisma migrate dev --name init   # crea las tablas en Neon y la carpeta prisma/migrations
npx prisma db seed                   # usuarios, categorías y solicitudes de ejemplo
npm run dev                          # backend en http://localhost:3001
```

Pruebas automáticas de las reglas del ciclo de vida:

```bash
npm test
```

## 3. Frontend en local

```bash
cd frontend
npm install
npm run dev     # http://localhost:3000 (usa el proxy de Vite hacia el backend)
```

## 4. Usuarios de prueba (creados por el seed)

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@universidad.edu | Admin123! |
| Estudiante | estudiante1@universidad.edu | Estudiante123! |
| Estudiante | estudiante2@universidad.edu | Estudiante123! |
| Funcionario | funcionario1@universidad.edu | Funcionario123! |
| Funcionario | funcionario2@universidad.edu | Funcionario123! |
| Supervisor | supervisor@universidad.edu | Supervisor123! |

## 5. Despliegue

### Backend (Render, servicio web)

| Campo | Valor |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install && npm run build && npx prisma migrate deploy` |
| Start Command | `npm start` |

Variables de entorno en Render: `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET` (mínimo 32 caracteres), `JWT_EXPIRATION=24h`, `NODE_ENV=production` y `CORS_ORIGIN` con la URL del frontend (por ejemplo `https://mi-app.vercel.app`). Render asigna `PORT` automáticamente.

### Frontend (Vercel)

| Campo | Valor |
|---|---|
| Root Directory | `frontend` |
| Framework | Vite |
| Variable de entorno | `VITE_API_URL=https://mi-backend.onrender.com/api` |

El archivo `frontend/vercel.json` redirige todas las rutas a `index.html` para que funcionen enlaces como `/solicitud/123`.

## Problemas frecuentes

- **`P1001: Can't reach database server`**: revisar que las cadenas terminen en `?sslmode=require` y que `DIRECT_URL` no tenga `-pooler`.
- **Error de CORS en el navegador**: la URL del frontend debe estar en `CORS_ORIGIN` del backend (varias separadas por coma).
- **`JWT_SECRET debe definirse en producción`**: falta la variable o tiene menos de 32 caracteres.
