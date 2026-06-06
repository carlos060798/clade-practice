#!/bin/bash

# Script bash para probar el hook HTTP
# Uso: ./test-hook.sh [token] [servidor]

TOKEN="${1:-test-token-123}"
SERVER="${2:-http://localhost:8080}"

echo "🧪 Probando Hook HTTP PreToolUse"
echo "================================="

# 1️⃣ Health check
echo ""
echo "1️⃣ Verificando salud del servidor..."
HEALTH=$(curl -s -o /dev/null -w "%{http_code}" "$SERVER/health")
if [ "$HEALTH" = "200" ]; then
    echo "✅ Servidor corriendo (200)"
else
    echo "❌ ERROR: El servidor no está disponible en $SERVER"
    echo "   Inicia: node .claude/hooks/hook-server.js"
    exit 1
fi

# 2️⃣ Sin token
echo ""
echo "2️⃣ Test SIN token (debe fallar con 401)..."
NO_TOKEN=$(curl -s -w "\n%{http_code}" -X POST "$SERVER/hooks/pre-tool-use" \
    -H "Content-Type: application/json" \
    -d '{"toolName":"Bash"}')
STATUS=$(echo "$NO_TOKEN" | tail -1)
BODY=$(echo "$NO_TOKEN" | head -1)
if [ "$STATUS" = "401" ]; then
    echo "✅ Correcto: Rechazado sin token (401)"
    echo "   Error: $(echo "$BODY" | grep -o '"error":"[^"]*' | cut -d'"' -f4)"
else
    echo "❌ Error inesperado: $STATUS"
fi

# 3️⃣ Token incorrecto
echo ""
echo "3️⃣ Test CON token INCORRECTO (debe fallar con 403)..."
BAD_TOKEN=$(curl -s -w "\n%{http_code}" -X POST "$SERVER/hooks/pre-tool-use" \
    -H "Content-Type: application/json" \
    -H "X-Hook-Token: token-incorrecto" \
    -d '{"toolName":"Bash","toolArgs":{}}')
STATUS=$(echo "$BAD_TOKEN" | tail -1)
BODY=$(echo "$BAD_TOKEN" | head -1)
if [ "$STATUS" = "403" ]; then
    echo "✅ Correcto: Rechazado con token incorrecto (403)"
    echo "   Error: $(echo "$BODY" | grep -o '"error":"[^"]*' | cut -d'"' -f4)"
else
    echo "❌ Error inesperado: $STATUS"
fi

# 4️⃣ Token correcto
echo ""
echo "4️⃣ Test CON token CORRECTO (debe funcionar)..."
GOOD_TOKEN=$(curl -s -w "\n%{http_code}" -X POST "$SERVER/hooks/pre-tool-use" \
    -H "Content-Type: application/json" \
    -H "X-Hook-Token: $TOKEN" \
    -d '{"toolName":"Bash","toolArgs":{"command":"git status"}}')
STATUS=$(echo "$GOOD_TOKEN" | tail -1)
BODY=$(echo "$GOOD_TOKEN" | head -1)
if [ "$STATUS" = "200" ]; then
    echo "✅ EXITOSO: Hook ejecutado correctamente (200)"
    echo "   Respuesta: $BODY"
    ALLOWED=$(echo "$BODY" | grep -o '"allowed":[^,}]*' | cut -d':' -f2)
    echo "   Allowed: $ALLOWED"
else
    echo "❌ Error: Status $STATUS"
    echo "   Body: $BODY"
fi

# 5️⃣ Sin toolName
echo ""
echo "5️⃣ Test SIN toolName requerido (debe fallar con 400)..."
NO_TOOL=$(curl -s -w "\n%{http_code}" -X POST "$SERVER/hooks/pre-tool-use" \
    -H "Content-Type: application/json" \
    -H "X-Hook-Token: $TOKEN" \
    -d '{"toolArgs":{}}')
STATUS=$(echo "$NO_TOOL" | tail -1)
BODY=$(echo "$NO_TOOL" | head -1)
if [ "$STATUS" = "400" ]; then
    echo "✅ Correcto: Rechazado sin toolName (400)"
    echo "   Error: $(echo "$BODY" | grep -o '"error":"[^"]*' | cut -d'"' -f4)"
else
    echo "❌ Error inesperado: $STATUS"
fi

echo ""
echo "================================="
echo "✅ Pruebas completadas"
