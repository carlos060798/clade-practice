# ⚡ Inicio Rápido: Probar el Hook HTTP

## 3 pasos rápidos:

### 1️⃣ Terminal 1: Inicia el servidor

**Windows (PowerShell):**
```powershell
$env:MY_TOKEN = "test-token-123"
node .claude/hooks/hook-server.js
```

**Linux/macOS (Bash):**
```bash
export MY_TOKEN="test-token-123"
node .claude/hooks/hook-server.js
```

Espera a ver: `🪝 Hook server escuchando en http://localhost:8080`

---

### 2️⃣ Terminal 2: Ejecuta las pruebas

**Windows (PowerShell):**
```powershell
$env:MY_TOKEN = "test-token-123"
.\.claude\hooks\test-hook.ps1
```

**Linux/macOS (Bash):**
```bash
export MY_TOKEN="test-token-123"
node .claude/hooks/test-hook.js
```

---

### 3️⃣ Verifica los resultados

Deberías ver:
```
✅ Servidor corriendo (200)
✅ Rechazado sin token (401)
✅ Rechazado con token incorrecto (403)
✅ EXITOSO: Hook ejecutado correctamente (200)
✅ Rechazado sin toolName (400)
```

Si todo tiene ✅, **¡el hook está funcionando correctamente!**

---

## Alternativa: Prueba manual rápida

```bash
# En cualquier terminal (el servidor debe estar corriendo)
curl -X POST http://localhost:8080/hooks/pre-tool-use \
  -H "Content-Type: application/json" \
  -H "X-Hook-Token: test-token-123" \
  -d '{"toolName":"Bash"}' | jq .
```

Deberías ver:
```json
{
  "allowed": true,
  "toolName": "Bash",
  "timestamp": "2026-06-06T..."
}
```

---

**Para más detalles, lee:** `TESTING_HOOK.md`
