# Servidor de Hooks HTTP para Claude Code

## Descripción

Este proyecto incluye un servidor Express que escucha webhooks del harness de Claude Code en `http://localhost:8080/hooks/pre-tool-use`.

## Configuración de Seguridad

### 1. Configurar el token de autenticación

Antes de ejecutar el servidor, define la variable de entorno `MY_TOKEN`:

**En PowerShell:**
```powershell
$env:MY_TOKEN = "tu-token-seguro-aqui"
node .claude/hooks/hook-server.js
```

**En Bash/Linux/macOS:**
```bash
export MY_TOKEN="tu-token-seguro-aqui"
node .claude/hooks/hook-server.js
```

### 2. Endpoints disponibles

#### POST `/hooks/pre-tool-use`
Maneja eventos PreToolUse del harness de Claude Code.

**Headers requeridos:**
- `X-Hook-Token: ${MY_TOKEN}` (Token de autenticación)
- `Content-Type: application/json`

**Body:**
```json
{
  "toolName": "Bash",
  "toolArgs": {}
}
```

**Respuesta exitosa (200):**
```json
{
  "allowed": true,
  "toolName": "Bash",
  "timestamp": "2026-06-06T10:30:00.000Z"
}
```

**Respuesta error autenticación (401):**
```json
{
  "error": "Token faltante",
  "allowed": false
}
```

#### GET `/health`
Verifica el estado del servidor.

**Respuesta (200):**
```json
{
  "status": "ok",
  "service": "hook-server"
}
```

## Cómo funciona

1. **Validación de token**: Cada petición POST al hook verifica el header `X-Hook-Token` contra `MY_TOKEN`.
2. **Log de auditoría**: Los hooks aprobados se registran con timestamp.
3. **Respuesta segura**: El servidor responde con `allowed: true/false` y sin exponer secretos.

## Integración con settings.json

La configuración en `.claude/settings.json` incluye:

```json
{
  "type": "http",
  "url": "http://localhost:8080/hooks/pre-tool-use",
  "timeout": 30,
  "headers": {
    "Content-Type": "application/json",
    "X-Hook-Token": "${MY_TOKEN}"
  },
  "allowedEnvVars": ["MY_TOKEN"],
  "validateResponse": {
    "statusCode": [200, 201],
    "contentType": "application/json"
  }
}
```

## Notas de Seguridad

- **Nunca hardcodees tokens** en archivos de configuración
- **Usa variables de entorno** para almacenar secretos
- **Valida siempre** el token antes de procesar
- **Registra fallos** de autenticación para auditoría
- **Usa HTTPS en producción** (no solo HTTP localhost)

## Ejecución

Para iniciar el servidor:

```bash
node .claude/hooks/hook-server.js
```

El servidor estará disponible en `http://localhost:8080`.
