const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'kohi-secret-key-development';

/**
 * Middleware de autenticación para proteger rutas
 * Valida el token JWT del header Authorization y adjunta el userId a la request
 * @param {object} req - Objeto request de Express
 * @param {object} res - Objeto response de Express
 * @param {function} next - Función para pasar al siguiente middleware
 * @returns {void} Llama a next() si el token es válido o devuelve error 401
 * @throws {Error} Si el token es inválido o ha expirado
 */
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

/**
 * Genera un JWT para un usuario
 * @param {number|string} userId - ID único del usuario
 * @returns {string} Token JWT firmado con expiración de 7 días
 * @throws {Error} Si no se puede crear el token
 */
function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

module.exports = { authMiddleware, generateToken };
