// POST /auth/signup, POST /auth/login, GET /auth/me
const express = require('express');
const bcrypt = require('bcryptjs');
const { db, now, newId } = require('../db');
const { signToken, requireAuth } = require('../auth');

const router = express.Router();

function readCredentials(body) {
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  return { email, password };
}

const missing = { error: 'invalid_input', message: 'Email and password are required.' };

router.post('/signup', (req, res) => {
  const { email, password } = readCredentials(req.body);
  if (!email || !password) return res.status(400).json(missing);
  if (password.length < 8) {
    return res.status(400).json({ error: 'weak_password', message: 'Password must be at least 8 characters' });
  }
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    return res.status(409).json({ error: 'email_taken', message: 'Email already registered' });
  }

  const user = { id: newId(), email };
  db.prepare('INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)')
    .run(user.id, email, bcrypt.hashSync(password, 10), now());

  res.status(201).json({ access_token: signToken(user), user });
});

router.post('/login', (req, res) => {
  const { email, password } = readCredentials(req.body);
  if (!email || !password) return res.status(400).json(missing);

  const row = db.prepare('SELECT id, email, password_hash FROM users WHERE email = ?').get(email);
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: 'invalid_credentials', message: 'Invalid email or password' });
  }

  const user = { id: row.id, email: row.email };
  res.json({ access_token: signToken(user), user });
});

router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT id, email FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(401).json({ error: 'unauthorized', message: 'Please log in.' });
  res.json({ user });
});

module.exports = router;
