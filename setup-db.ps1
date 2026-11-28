# Script para configurar PostgreSQL y ejecutar migraciones

Write-Host "================================" -ForegroundColor Cyan
Write-Host "Setup PostgreSQL y Migraciones" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Verificar si psql está disponible
Write-Host "Verificando PostgreSQL..." -ForegroundColor Yellow
$pgVersion = psql --version 2>&1

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ PostgreSQL no está instalado o no está en el PATH" -ForegroundColor Red
    Write-Host ""
    Write-Host "Opciones:" -ForegroundColor Yellow
    Write-Host "1. Instala PostgreSQL desde: https://www.postgresql.org/download/windows/"
    Write-Host "2. O usa Docker: docker-compose up -d"
    exit 1
}

Write-Host "✅ PostgreSQL detectado: $pgVersion" -ForegroundColor Green
Write-Host ""

# Verificar conexión a PostgreSQL
Write-Host "Probando conexión a PostgreSQL..." -ForegroundColor Yellow
$connectionTest = psql -h localhost -U usuario -d postgres -c "SELECT 1;" 2>&1

if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  No se puede conectar a PostgreSQL" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Intenta crear la base de datos manualmente:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "psql -U postgres"
    Write-Host ""
    Write-Host "CREATE USER usuario WITH PASSWORD 'contraseña_segura';"
    Write-Host "CREATE DATABASE sistema_solicitudes OWNER usuario;"
    Write-Host "\q"
    Write-Host ""
    Write-Host "Luego ejecuta este script nuevamente."
    exit 1
}

Write-Host "✅ Conexión exitosa a PostgreSQL" -ForegroundColor Green
Write-Host ""

# Ir a backend
Write-Host "Entrando a directorio backend..." -ForegroundColor Yellow
cd backend

# Instalar pg si no está
Write-Host "Verificando pg (driver de PostgreSQL)..." -ForegroundColor Yellow
$pgExists = npm ls pg 2>&1 | Select-String "pg@"
if (-not $pgExists) {
    Write-Host "Instalando pg..." -ForegroundColor Yellow
    npm install pg --save
}
Write-Host "✅ pg disponible" -ForegroundColor Green
Write-Host ""

# Ejecutar migraciones
Write-Host "Ejecutando migraciones de Prisma..." -ForegroundColor Yellow
npx prisma migrate dev --name init

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Migraciones completadas" -ForegroundColor Green
} else {
    Write-Host "❌ Error en migraciones" -ForegroundColor Red
    exit 1
}

# Cargar datos de prueba
Write-Host ""
Write-Host "Cargando datos de prueba..." -ForegroundColor Yellow
npx prisma db seed

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Datos de prueba cargados" -ForegroundColor Green
} else {
    Write-Host "⚠️  Error cargando datos (puede ser normal si ya existen)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "✅ Setup completado exitosamente" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Próximos pasos:" -ForegroundColor Yellow
Write-Host "1. Inicia el backend: npm run dev"
Write-Host "2. En otra terminal, inicia el frontend: cd ../frontend && npm run dev"
Write-Host ""
