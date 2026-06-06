# Script PowerShell para probar el hook HTTP
# Uso: .\test-hook.ps1

param(
    [string]$Token = "test-token-123",
    [string]$ServerUrl = "http://localhost:8080"
)

Write-Host "🧪 Probando Hook HTTP PreToolUse" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan

# 1. Verificar que el servidor está corriendo
Write-Host "`n1️⃣ Verificando salud del servidor..." -ForegroundColor Yellow
try {
    $healthResponse = Invoke-WebRequest -Uri "$ServerUrl/health" -Method Get -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✅ Servidor corriendo: $($healthResponse.StatusCode)" -ForegroundColor Green
    Write-Host "   Respuesta: $($healthResponse.Content)" -ForegroundColor Gray
} catch {
    Write-Host "❌ ERROR: El servidor no está disponible en $ServerUrl" -ForegroundColor Red
    Write-Host "   Inicia el servidor con: node .claude/hooks/hook-server.js" -ForegroundColor Yellow
    exit 1
}

# 2. Test SIN token (debe fallar con 401)
Write-Host "`n2️⃣ Test SIN token (debe fallar)..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$ServerUrl/hooks/pre-tool-use" `
        -Method Post `
        -Headers @{"Content-Type" = "application/json"} `
        -Body '{"toolName":"Bash"}' `
        -TimeoutSec 5 `
        -ErrorAction Stop
    Write-Host "❌ INESPERADO: Debería haber fallado sin token" -ForegroundColor Red
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 401) {
        Write-Host "✅ Correcto: Rechazado sin token (401)" -ForegroundColor Green
        Write-Host "   Error: $(($_.ErrorDetails.Message | ConvertFrom-Json).error)" -ForegroundColor Gray
    } else {
        Write-Host "❌ Error inesperado: $statusCode" -ForegroundColor Red
    }
}

# 3. Test CON token INCORRECTO (debe fallar con 403)
Write-Host "`n3️⃣ Test CON token INCORRECTO (debe fallar)..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$ServerUrl/hooks/pre-tool-use" `
        -Method Post `
        -Headers @{
            "Content-Type" = "application/json"
            "X-Hook-Token" = "token-incorrecto"
        } `
        -Body '{"toolName":"Bash","toolArgs":{}}' `
        -TimeoutSec 5 `
        -ErrorAction Stop
    Write-Host "❌ INESPERADO: Debería haber fallado con token incorrecto" -ForegroundColor Red
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 403) {
        Write-Host "✅ Correcto: Rechazado con token incorrecto (403)" -ForegroundColor Green
        Write-Host "   Error: $(($_.ErrorDetails.Message | ConvertFrom-Json).error)" -ForegroundColor Gray
    } else {
        Write-Host "❌ Error inesperado: $statusCode" -ForegroundColor Red
    }
}

# 4. Test CON token CORRECTO (debe funcionar)
Write-Host "`n4️⃣ Test CON token CORRECTO (debe funcionar)..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$ServerUrl/hooks/pre-tool-use" `
        -Method Post `
        -Headers @{
            "Content-Type" = "application/json"
            "X-Hook-Token" = $Token
        } `
        -Body '{"toolName":"Bash","toolArgs":{"command":"git status"}}' `
        -TimeoutSec 5 `
        -ErrorAction Stop

    $body = $response.Content | ConvertFrom-Json
    Write-Host "✅ EXITOSO: Hook ejecutado correctamente (200)" -ForegroundColor Green
    Write-Host "   Respuesta: $($response.Content)" -ForegroundColor Gray
    Write-Host "   Allowed: $($body.allowed)" -ForegroundColor Gray
    Write-Host "   Tool: $($body.toolName)" -ForegroundColor Gray
    Write-Host "   Timestamp: $($body.timestamp)" -ForegroundColor Gray
} catch {
    Write-Host "❌ ERROR: La petición con token correcto falló" -ForegroundColor Red
    Write-Host "   Status: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
    Write-Host "   Message: $($_.Exception.Message)" -ForegroundColor Red
}

# 5. Test SIN toolName (debe fallar con 400)
Write-Host "`n5️⃣ Test SIN toolName requerido (debe fallar)..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$ServerUrl/hooks/pre-tool-use" `
        -Method Post `
        -Headers @{
            "Content-Type" = "application/json"
            "X-Hook-Token" = $Token
        } `
        -Body '{"toolArgs":{}}' `
        -TimeoutSec 5 `
        -ErrorAction Stop
    Write-Host "❌ INESPERADO: Debería haber fallado sin toolName" -ForegroundColor Red
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 400) {
        Write-Host "✅ Correcto: Rechazado sin toolName (400)" -ForegroundColor Green
        Write-Host "   Error: $(($_.ErrorDetails.Message | ConvertFrom-Json).error)" -ForegroundColor Gray
    } else {
        Write-Host "❌ Error inesperado: $statusCode" -ForegroundColor Red
    }
}

Write-Host "`n=================================" -ForegroundColor Cyan
Write-Host "✅ Pruebas completadas" -ForegroundColor Green
