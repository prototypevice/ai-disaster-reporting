require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const db = require('./db');
const { signToken, authMiddleware } = require('./auth');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Helper queries
const createUserStmt = db.prepare('INSERT INTO users (username, email, password_hash, created_at) VALUES (?, ?, ?, ?)');
const getUserByUsername = db.prepare('SELECT id, username, email, password_hash, created_at FROM users WHERE username = ?');
const getUserById = db.prepare('SELECT id, username, email, created_at FROM users WHERE id = ?');

const insertReport = db.prepare('INSERT INTO reports (type, severity, lat, lng, notes, image, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
const selectReports = db.prepare(`SELECT r.id, r.type, r.severity, r.lat, r.lng, r.notes, r.image, r.user_id, r.created_at, u.username
  FROM reports r LEFT JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC`);

// Register
app.post('/api/register', async (req, res) => {
  const { username, email, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });

  const existing = getUserByUsername.get(username);
  if (existing) return res.status(400).json({ error: 'username already taken' });

  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(password, salt);
  const now = Date.now();
  try {
    const info = createUserStmt.run(username, email || null, hash, now);
    const user = getUserById.get(info.lastInsertRowid);
    const token = signToken({ id: user.id, username: user.username });
    res.json({ user, token });
  } catch (err) {
    console.error('register error', err);
    res.status(500).json({ error: 'failed to create user' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });

  const user = getUserByUsername.get(username);
  if (!user) return res.status(400).json({ error: 'invalid credentials' });

  const ok = bcrypt.compareSync(password, user.password_hash || '');
  if (!ok) return res.status(400).json({ error: 'invalid credentials' });

  const token = signToken({ id: user.id, username: user.username });
  res.json({ user: { id: user.id, username: user.username, email: user.email }, token });
});

// Whoami
app.get('/api/me', authMiddleware, (req, res) => {
  const user = getUserById.get(req.user.id);
  if (!user) return res.status(404).json({ error: 'not found' });
  res.json({ user });
});

// Reports - list
app.get('/api/reports', (req, res) => {
  try {
    const rows = selectReports.all();
    const mapped = rows.map((r) => ({ id: r.id, type: r.type, severity: r.severity, position: [r.lat, r.lng], notes: r.notes, image: r.image, user_id: r.user_id, username: r.username, created_at: r.created_at }));
    res.json({ reports: mapped });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to read reports' });
  }
});

// Reports - create (auth required)
app.post('/api/reports', authMiddleware, (req, res) => {
  const { type, severity, position, notes, image } = req.body || {};
  if (!position || typeof position[0] !== 'number' || typeof position[1] !== 'number') return res.status(400).json({ error: 'position required' });
  const now = Date.now();
  try {
    const info = insertReport.run(type || null, severity || null, position[0], position[1], notes || null, image || null, req.user.id, now);
    const rows = selectReports.all();
    const created = rows.find(r => r.id === info.lastInsertRowid);
    res.json({ report: created });
  } catch (err) {
    console.error('create report', err);
    res.status(500).json({ error: 'failed to create report' });
  }
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on port ${PORT}`);
});
