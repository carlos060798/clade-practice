---
name: token-counter
description: Registra y reporta el consumo de tokens en la sesión actual
disable-model-invocation: true
---

## Token Usage Logger

Registra el consumo de tokens para la sesión: ${CLAUDE_SESSION_ID}

!`cat > ~/.claude/logs/tokens-${CLAUDE_SESSION_ID}.log << 'EOF'
Session ID: ${CLAUDE_SESSION_ID}
Timestamp: $(date)
Effort Level: ${CLAUDE_EFFORT}
Context: $ARGUMENTS
EOF`

**Instrucciones:**
1. Registra el ID de sesión actual
2. Captura la marca de tiempo
3. Guarda el nivel de esfuerzo activo
4. Almacena contexto adicional pasado como argumentos

Invoca con: `/token-counter "contexto de tu sesión"`