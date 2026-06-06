#!/usr/bin/env pwsh
<#
.DESCRIPTION
Controla y aplica las convenciones del proyecto actual.
Se ejecuta como hook para validar y instalar dependencias automáticamente.
#>

$PROJECT_DIR = $env:CLAUDE_PROJECT_DIR
$CONVENTIONS = @{
    "package.json" = @{
        "check" = "node", "npm"
        "description" = "Proyecto Node.js detectado"
    }
    "src/app.js" = @{
        "check" = "Express.js backend"
        "description" = "Aplicación Express encontrada"
    }
}

function Log-Event {
    param([string]$message)
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    Add-Content -Path "$PROJECT_DIR\.claude\hook\convenciones.log" -Value "[$timestamp] $message"
}

function Install-Dependencies {
    Log-Event "Instalando dependencias del proyecto..."
    Push-Location $PROJECT_DIR
    try {
        npm install 2>&1 | ForEach-Object { Log-Event $_ }
        Log-Event "Dependencias instaladas correctamente"
    }
    catch {
        Log-Event "Error al instalar dependencias: $_"
    }
    finally {
        Pop-Location
    }
}

function Check-Conventions {
    Log-Event "=== Verificando convenciones del proyecto ==="

    if (Test-Path "$PROJECT_DIR\package.json") {
        Log-Event "✓ Proyecto Node.js detectado (package.json existe)"

        if (-not (Test-Path "$PROJECT_DIR\node_modules")) {
            Log-Event "⚠ node_modules no encontrado - instalando dependencias..."
            Install-Dependencies
        }
        else {
            Log-Event "✓ Dependencias ya instaladas"
        }
    }

    if (Test-Path "$PROJECT_DIR\src\app.js") {
        Log-Event "✓ Aplicación Express encontrada (src/app.js existe)"
    }

    Log-Event "=== Verificación completada ==="
}

# Ejecutar verificación
Check-Conventions
exit 0
