# Configuración de PostgreSQL

## Opción 1: Instalar PostgreSQL Localmente (Windows)

### Paso 1: Descargar PostgreSQL
1. Ve a https://www.postgresql.org/download/windows/
2. Descarga PostgreSQL 15 (o superior)
3. Ejecuta el instalador

### Paso 2: Configuración de Instalación
- **Puerto:** 5432 (por defecto)
- **Usuario:** postgres
- **Contraseña:** Define una contraseña segura

### Paso 3: Crear la Base de Datos y Usuario

Abre **pgAdmin** o **SQL Shell (psql)** e ejecuta:

```sql
-- Crear usuario
CREATE USER usuario WITH PASSWORD 'contraseña_segura';

-- Crear base de datos
CREATE DATABASE sistema_solicitudes OWNER usuario;

-- Configurar permisos
ALTER ROLE usuario SET client_encoding TO 'utf8';
ALTER ROLE usuario SET default_transaction_isolation TO 'read committed';
ALTER ROLE usuario SET default_transaction_deferrable TO on;
ALTER ROLE usuario SET timezone TO 'UTC';

-- Verificar
\l
\du
```

---

## Opción 2: Usar Docker (Recomendado)

### Paso 1: Instalar Docker Desktop
- Windows: https://www.docker.com/products/docker-desktop/
- Instala e inicia Docker Desktop

### Paso 2: Ejecutar PostgreSQL con Docker Compose

En la raíz del proyecto:

```bash
docker-compose up -d
```

### Verificar que está corriendo:

```bash
docker ps
docker logs sistema_db
```

---

## Paso Final: Migraciones de Prisma

Una vez que PostgreSQL esté corriendo:

```bash
cd backend

# Si aún no has instalado pg:
npm install pg

# Ejecutar migraciones
npx prisma migrate dev --name init

# Cargar datos de prueba
npx prisma db seed
```

---

## Verificación

### Conectar a la BD:

**Con psql:**
```bash
psql -U usuario -d sistema_solicitudes -h localhost
```

**Ver tablas:**
```sql
\dt
```

---

## Troubleshooting

### "Connection refused"
- ✅ Verifica que PostgreSQL está corriendo
- ✅ Verifica el puerto 5432 en firewall
- ✅ Verifica DATABASE_URL en .env

### "Could not connect to database"
```bash
# Verifica la URL en .env
cat backend/.env | grep DATABASE_URL

# Debe ser:
# postgresql://usuario:contraseña_segura@localhost:5432/sistema_solicitudes
```

### "Role 'usuario' does not exist"
```sql
-- En psql como postgres:
CREATE USER usuario WITH PASSWORD 'contraseña_segura';
GRANT ALL PRIVILEGES ON DATABASE sistema_solicitudes TO usuario;
```

