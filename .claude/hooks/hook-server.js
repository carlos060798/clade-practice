const express = require('express');
const app = express();
const PORT = 8080;

app.use(express.json());

/**
 * Valida el token del hook
 * @param {string} token - Token a validar del header X-Hook-Token
 * @returns {boolean} True si el token es válido, false en caso contrario
 */
function validateToken(token) {
  const validToken = process.env.MY_TOKEN;
  if (!validToken) {
    console.warn('MY_TOKEN no está configurada');
    return false;
  }
  return token === validToken;
}

/**
 * Maneja las peticiones PreToolUse del hook
 * Valida la herramienta ejecutada y registra logs de auditoría
 * @param {object} req - Objeto request de Express
 * @param {object} res - Objeto response de Express
 * @returns {object} JSON con estado de validación
 */
app.post('/hooks/pre-tool-use', (req, res) => {
  const token = req.headers['x-hook-token'];

  if (!token) {
    return res.status(401).json({
      error: 'Token faltante',
      allowed: false
    });
  }

  if (!validateToken(token)) {
    console.error('[SECURITY] Token inválido en hook PreToolUse');
    return res.status(403).json({
      error: 'Token inválido',
      allowed: false
    });
  }

  const { toolName, toolArgs } = req.body || {};

  if (!toolName) {
    return res.status(400).json({
      error: 'toolName es requerido',
      allowed: false
    });
  }

  // Log de auditoría
  console.log(`[${new Date().toISOString()}] Hook PreToolUse: ${toolName}`);

  // Retorna respuesta válida
  res.status(200).json({
    allowed: true,
    toolName,
    timestamp: new Date().toISOString()
  });
});

/**
 * Health check del servidor de hooks
 * @param {object} req - Request de Express
 * @param {object} res - Response de Express
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'hook-server'
  });
});

/**
 * Inicia el servidor de hooks
 * @async
 */
async function start() {
  app.listen(PORT, () => {
    console.log(`🪝 Hook server escuchando en http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  start().catch(err => {
    console.error('Error al iniciar hook server:', err);
    process.exit(1);
  });
}

module.exports = app;
