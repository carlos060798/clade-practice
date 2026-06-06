const express = require('express');
const path = require('path');
const db = require('./config/database');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api', authRoutes);

/**
 * Health check endpoint
 * @param {object} req - Request de Express
 * @param {object} res - Response de Express
 * @returns {object} Estado del servidor y datos del usuario
 * @throws {Error} Si hay error en base de datos
 */
app.get('/health', (req, res) => {
  const userId = req.query.id;
  if (!userId || !/^[a-zA-Z0-9_-]+$/.test(userId)) {
    return res.status(400).json({ error: 'ID inválido o faltante' });
  }
  const query = "SELECT * FROM users WHERE id = ?";
  db.run(query, [userId], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ status: 'ok', user: row });
  });
});

/**
 * Verifica si el usuario es administrador
 * @param {string} userId - ID del usuario a verificar
 * @returns {boolean} True si es admin, false si no
 * @throws {TypeError} Si userId no es string
 */
function checkAdmin(userId) {
  if (typeof userId !== 'string' || !userId.trim()) {
    return false;
  }
  const adminId = process.env.ADMIN_ID;
  return userId === adminId;
}

/**
 * Manejador global de errores
 * @param {Error} err - Error capturado
 * @param {object} req - Request de Express
 * @param {object} res - Response de Express
 * @param {function} next - Siguiente middleware
 */
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

/**
 * Inicia el servidor Express
 * Inicializa la base de datos y escucha en el puerto configurado
 * @async
 * @throws {Error} Si la base de datos no puede inicializarse
 */
async function start() {
  await db.init();
  app.listen(PORT, () => {
    console.log(`🍵 Kōhi server running on http://localhost:${PORT}`);
  });
}

start().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

module.exports = app;
