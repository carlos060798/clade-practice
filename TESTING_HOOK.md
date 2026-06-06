# 🧪 Guía de Pruebas para Hook HTTP

## Paso 1: Inicia el servidor de hooks

En una **terminal/PowerShell nueva**, configura el token y inicia el servidor:

### Windows PowerShell:
```powershell
$env:MY_TOKEN = "test-token-123"
node .claude/hooks/hook-server.js
```

Deberías ver:
```
🪝 Hook server escuchando en http://localhost:8080
```

### Linux/macOS:
```bash
export MY_TOKEN="test-token-123"
node .claude/hooks/hook-server.js
```

---

## Paso 2: Prueba el hook (elige UNA de las 3 opciones)

### **OPCIÓN 1: PowerShell (Recomendado para Windows)**

```powershell
# En otra terminal, dentro del proyecto
$env:MY_TOKEN = "test-token-123"
.\.claude\hooks\test-hook.ps1 "test-token-123"
```

**Salida esperada:**
```
🧪 Probando Hook HTTP PreToolUse
=================================

1️⃣ Verificando salud del servidor...
✅ Servidor corriendo: 200

2️⃣ Test SIN token (debe fallar)...
✅ Correcto: Rechazado sin token (401)
   Error: Token faltante

3️⃣ Test CON token INCORRECTO (debe fallar)...
✅ Correcto: Rechazado con token incorrecto (403)
   Error: Token inválido

4️⃣ Test CON token CORRECTO (debe funcionar)...
✅ EXITOSO: Hook ejecutado correctamente (200)
   Respuesta: {"allowed":true,"toolName":"Bash","timestamp":"2026-06-06T..."}
   Allowed: true
   Tool: Bash
   Timestamp: 2026-06-06T10:30:00.000Z

5️⃣ Test SIN toolName requerido (debe fallar)...
✅ Correcto: Rechazado sin toolName (400)
   Error: toolName es requerido

=================================
✅ Pruebas completadas
```

---

### **OPCIÓN 2: Node.js (Multiplataforma)**

```bash
node .claude/hooks/test-hook.js "test-token-123" "http://localhost:8080"
```

**Salida esperada:** (igual a PowerShell, formato similar)

---

### **OPCIÓN 3: Bash/curl (Linux/macOS)**

```bash
chmod +x .claude/hooks/test-hook.sh
./.claude/hooks/test-hook.sh "test-token-123" "http://localhost:8080"
```

**Salida esperada:** (igual a PowerShell, formato similar)

---

## Paso 3: Pruebas manuales con curl

Si quieres probar manualmente cada endpoint:

### Health check (debe devolver 200)
```bash
curl -s http://localhost:8080/health | jq .
```

Respuesta:
```json
{
  "status": "ok",
  "service": "hook-server"
}
```

### POST sin token (debe devolver 401)
```bash
curl -X POST http://localhost:8080/hooks/pre-tool-use \
  -H "Content-Type: application/json" \
  -d '{"toolName":"Bash"}' | jq .
```

Respuesta:
```json
{
  "error": "Token faltante",
  "allowed": false
}
```

### POST con token correcto (debe devolver 200)
```bash
curl -X POST http://localhost:8080/hooks/pre-tool-use \
  -H "Content-Type: application/json" \
  -H "X-Hook-Token: test-token-123" \
  -d '{"toolName":"Bash","toolArgs":{"command":"git status"}}' | jq .
```

Respuesta:
```json
{
  "allowed": true,
  "toolName": "Bash",
  "timestamp": "2026-06-06T10:30:00.000Z"
}
```

### POST con token incorrecto (debe devolver 403)
```bash
curl -X POST http://localhost:8080/hooks/pre-tool-use \
  -H "Content-Type: application/json" \
  -H "X-Hook-Token: token-incorrecto" \
  -d '{"toolName":"Bash"}' | jq .
```

Respuesta:
```json
{
  "error": "Token inválido",
  "allowed": false
}
```

---

## Resumen de respuestas esperadas

| Escenario | Status | Respuesta |
|-----------|--------|-----------|
| Health check | 200 | `{"status":"ok","service":"hook-server"}` |
| POST sin token | 401 | `{"error":"Token faltante","allowed":false}` |
| POST token incorrecto | 403 | `{"error":"Token inválido","allowed":false}` |
| POST sin toolName | 400 | `{"error":"toolName es requerido","allowed":false}` |
| POST token correcto | 200 | `{"allowed":true,"toolName":"...","timestamp":"..."}` |

---

## Logs de auditoría

Mientras el servidor está corriendo, cada petición exitosa se registra:

```
[2026-06-06T10:30:00.000Z] Hook PreToolUse: Bash
[2026-06-06T10:30:05.123Z] Hook PreToolUse: Edit
```

Los errores de autenticación también se registran:
```
[SECURITY] Token inválido en hook PreToolUse
```

---

## Troubleshooting

### "Error: ECONNREFUSED 127.0.0.1:8080"
**Causa:** El servidor no está corriendo
**Solución:** Abre otra terminal y ejecuta:
```bash
node .claude/hooks/hook-server.js
```

### "Error: MY_TOKEN no está configurada"
**Causa:** No definiste la variable de entorno
**Solución:** En PowerShell:
```powershell
$env:MY_TOKEN = "tu-token"
```
O en Bash:
```bash
export MY_TOKEN="tu-token"
```

### "curl: command not found"
**Causa:** curl no está instalado
**Solución:** Usa PowerShell (`test-hook.ps1`) o Node.js (`test-hook.js`) en su lugar

---

## Integración real con Claude Code

Una vez que verifiques que el hook funciona:

1. El hook en `settings.json` enviará peticiones a `http://localhost:8080/hooks/pre-tool-use` ANTES de ejecutar cada comando Bash
2. Si el servidor no responde o devuelve `allowed: false`, Claude Code puede rechazar la herramienta
3. Los logs en el servidor te permitirán auditar qué se ejecuta

**Nota:** Asegúrate de que el servidor está corriendo mientras usas Claude Code con hooks HTTP activos.
