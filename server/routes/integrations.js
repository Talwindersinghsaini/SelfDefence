import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import db from '../db/index.js';

const router = Router();

const INTEGRATION_TYPES = [
  { type: 'plaid', name: 'Plaid', description: 'Bank account sync' },
  { type: 'newsapi', name: 'NewsAPI', description: 'News feeds for Market Intel' },
  { type: 'github', name: 'GitHub', description: 'Repository stats for ventures' },
  { type: 'google_sheets', name: 'Google Sheets', description: 'Import/export data' },
  { type: 'webhook', name: 'Webhook', description: 'Custom incoming webhooks' },
];

router.get('/types', (req, res) => {
  res.json(INTEGRATION_TYPES);
});

router.get('/', (req, res) => {
  try {
    const integrations = db.prepare('SELECT * FROM integrations WHERE user_id = ?').all(req.userId);
    res.json(integrations.map(i => ({ ...i, config: JSON.parse(i.config || '{}') })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', (req, res) => {
  try {
    const { type, name, config } = req.body;
    if (!type || !name) return res.status(400).json({ error: 'Type and name required' });

    const id = uuid();
    db.prepare('INSERT INTO integrations (id, user_id, type, name, config) VALUES (?, ?, ?, ?, ?)').run(
      id, req.userId, type, name, JSON.stringify(config || {})
    );
    res.status(201).json({ id, type, name, enabled: 0, config: config || {} });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', (req, res) => {
  try {
    const { enabled, config, name } = req.body;
    const updates = [];
    const params = [];

    if (enabled !== undefined) { updates.push('enabled = ?'); params.push(enabled ? 1 : 0); }
    if (config !== undefined) { updates.push('config = ?'); params.push(JSON.stringify(config)); }
    if (name !== undefined) { updates.push('name = ?'); params.push(name); }

    if (updates.length === 0) return res.status(400).json({ error: 'Nothing to update' });

    params.push(req.params.id, req.userId);
    db.prepare(`UPDATE integrations SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`).run(...params);

    const row = db.prepare('SELECT * FROM integrations WHERE id = ?').get(req.params.id);
    res.json({ ...row, config: JSON.parse(row.config || '{}') });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM integrations WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Generic webhook receiver
router.post('/webhook/:userId', (req, res) => {
  try {
    // Store webhook data as an alert
    const id = uuid();
    db.prepare('INSERT INTO alerts (id, user_id, type, severity, title, message) VALUES (?, ?, ?, ?, ?, ?)').run(
      id, req.params.userId, 'market', 'info', 'Webhook Received', JSON.stringify(req.body)
    );
    res.json({ received: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
