# Restaurar Base de Datos PostgreSQL

## Requisitos
- PostgreSQL 15 instalado
- Puerto 5433 disponible
- Usuario `usuario` con contraseña `samuelito`

## Pasos para Restaurar

### 1. Crear la Base de Datos y Usuario

```sql
-- En pgAdmin o psql como postgres:
CREATE USER usuario WITH PASSWORD 'samuelito';
CREATE DATABASE sistema_solicitudes OWNER usuario;
ALTER ROLE usuario SET client_encoding TO 'utf8';
ALTER ROLE usuario SET default_transaction_isolation TO 'read committed';
ALTER USER usuario CREATEDB;
```

### 2. Restaurar el Backup

**Con psql (línea de comandos):**

```bash
psql -U postgres -h localhost -p 5433 -d sistema_solicitudes < backup_db.sql
```

**O en PowerShell:**

```powershell
$env:PGPASSWORD="samuelito"
& "C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -h localhost -p 5433 -d sistema_solicitudes -f backup_db.sql
```

### 3. Verificar que se restauró correctamente

```bash
psql -U usuario -h localhost -p 5433 -d sistema_solicitudes
```

Luego ejecuta:
```sql
SELECT COUNT(*) FROM "Solicitud";
SELECT COUNT(*) FROM "Usuario";
SELECT COUNT(*) FROM "Categoria";
```

Deberías ver:
- Solicitud: 2 registros
- Usuario: 6 registros
- Categoria: 4 registros

## Información de la Base de Datos

- **Nombre:** sistema_solicitudes
- **Usuario:** usuario
- **Contraseña:** samuelito
- **Host:** localhost
- **Puerto:** 5433
- **Tablas:** 10
- **Datos de Prueba:** Incluidos

## Credenciales de Prueba del Sistema

```
Admin:
  Email: admin@universidad.edu
  Contraseña: Admin123!

Estudiante:
  Email: estudiante1@universidad.edu
  Contraseña: Estudiante123!

Funcionario:
  Email: funcionario1@universidad.edu
  Contraseña: Funcionario123!

Supervisor:
  Email: supervisor@universidad.edu
  Contraseña: Supervisor123!
```

## Si hay errores

### Error: "role usuario does not exist"
Crear el usuario primero ejecutando los comandos SQL del paso 1.

### Error: "database sistema_solicitudes does not exist"
Crear la base de datos primero.

### Error: "psql: command not found"
Agregar PostgreSQL al PATH o usar la ruta completa:
```
C:\Program Files\PostgreSQL\15\bin\psql.exe
```

## Soporte

Contactar a: Samuel Quesada
Email: samuelquesadacp@gmail.com
