const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../config/database');
const { generateToken, authMiddleware } = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/register - Registra un nuevo usuario en la lista de espera
 * Valida email y password, hashea la contraseña y asigna posición en la lista
 * @param {object} req - Request de Express con { name, email, password } en body
 * @param {object} res - Response de Express
 * @returns {object} JSON con { message, id, position, email } si es exitoso (201)
 * @throws {Error} 400 si faltan campos o password < 8 caracteres
 * @throws {Error} 409 si el email ya está registrado
 * @throws {Error} 500 si hay error en la base de datos
 */
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  // Validar campos
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Missing required fields: name, email, password' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  try {
    // Verificar si el email ya existe
    const existing = db.prepare('SELECT id FROM waitlist WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // Hash del password
    const passwordHash = await bcrypt.hash(password, 10);

    // Calcular siguiente posición
    const maxPosition = db.prepare('SELECT MAX(position) as max FROM waitlist').get();
    const nextPosition = (maxPosition.max || 0) + 1;

    // Insertar usuario
    const stmt = db.prepare(`
      INSERT INTO waitlist (name, email, password_hash, position)
      VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(name, email, passwordHash, nextPosition);

    res.status(201).json({
      message: 'User registered successfully',
      id: result.lastInsertRowid,
      position: nextPosition,
      email
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Missing email or password' });
  }

  try {
    const user = db.prepare('SELECT id, password_hash, name FROM waitlist WHERE email = ?').get(email);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user.id);

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, name: user.name, email }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// GET /api/me (protegido)
router.get('/me', authMiddleware, (req, res) => {
  try {
    const user = db.prepare(`
      SELECT name, email, position FROM waitlist WHERE id = ?
    `).get(req.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const total = db.prepare('SELECT COUNT(*) as count FROM waitlist').get().count;

    res.json({
      name: user.name,
      email: user.email,
      position: user.position,
      totalInWaitlist: total
    });
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Failed to fetch user data' });
  }
});

module.exports = router;
