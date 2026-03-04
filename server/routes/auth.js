import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import db from '../db/index.js';
import { generateToken } from '../middleware/auth.js';

const router = Router();

router.post('/register', (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const id = uuid();
    const passwordHash = bcrypt.hashSync(password, 10);

    db.prepare('INSERT INTO users (id, email, password_hash, name) VALUES (?, ?, ?, ?)').run(
      id, email, passwordHash, name || ''
    );

    const user = { id, email, name: name || '' };
    const token = generateToken(user);
    res.json({ user, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user);
    res.json({
      user: { id: user.id, email: user.email, name: user.name, active_panels: JSON.parse(user.active_panels) },
      token,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', (req, res) => {
  // This route uses authMiddleware from the parent
  try {
    const user = db.prepare('SELECT id, email, name, active_panels, dashboard_layout, created_at FROM users WHERE id = ?').get(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({
      ...user,
      active_panels: JSON.parse(user.active_panels),
      dashboard_layout: JSON.parse(user.dashboard_layout),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/me', (req, res) => {
  try {
    const { name, active_panels, dashboard_layout } = req.body;
    const updates = [];
    const params = [];

    if (name !== undefined) { updates.push('name = ?'); params.push(name); }
    if (active_panels !== undefined) { updates.push('active_panels = ?'); params.push(JSON.stringify(active_panels)); }
    if (dashboard_layout !== undefined) { updates.push('dashboard_layout = ?'); params.push(JSON.stringify(dashboard_layout)); }

    if (updates.length === 0) return res.status(400).json({ error: 'Nothing to update' });

    params.push(req.userId);
    db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params);

    const user = db.prepare('SELECT id, email, name, active_panels, dashboard_layout FROM users WHERE id = ?').get(req.userId);
    res.json({ ...user, active_panels: JSON.parse(user.active_panels), dashboard_layout: JSON.parse(user.dashboard_layout) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
