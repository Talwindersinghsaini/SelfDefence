import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import db from '../db/index.js';

const router = Router();

// Generic CRUD helper
function crudRouter(table, { extraInsertFields = [], foreignKey = null } = {}) {
  const r = Router();

  r.get('/', (req, res) => {
    try {
      const rows = db.prepare(`SELECT * FROM ${table} WHERE user_id = ? ORDER BY created_at DESC`).all(req.userId);
      res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
  });

  r.get('/:id', (req, res) => {
    try {
      const row = db.prepare(`SELECT * FROM ${table} WHERE id = ? AND user_id = ?`).get(req.params.id, req.userId);
      if (!row) return res.status(404).json({ error: 'Not found' });
      res.json(row);
    } catch (err) { res.status(500).json({ error: err.message }); }
  });

  r.post('/', (req, res) => {
    try {
      const id = uuid();
      const data = { id, user_id: req.userId, ...req.body };
      delete data.created_at;
      delete data.updated_at;

      const keys = Object.keys(data);
      const placeholders = keys.map(() => '?').join(', ');
      const values = keys.map(k => {
        const v = data[k];
        return typeof v === 'object' ? JSON.stringify(v) : v;
      });

      db.prepare(`INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`).run(...values);
      const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id);
      res.status(201).json(row);
    } catch (err) { res.status(500).json({ error: err.message }); }
  });

  r.put('/:id', (req, res) => {
    try {
      const existing = db.prepare(`SELECT * FROM ${table} WHERE id = ? AND user_id = ?`).get(req.params.id, req.userId);
      if (!existing) return res.status(404).json({ error: 'Not found' });

      const data = { ...req.body };
      delete data.id;
      delete data.user_id;
      delete data.created_at;

      const keys = Object.keys(data);
      if (keys.length === 0) return res.status(400).json({ error: 'Nothing to update' });

      const sets = keys.map(k => `${k} = ?`).join(', ');
      const values = keys.map(k => {
        const v = data[k];
        return typeof v === 'object' ? JSON.stringify(v) : v;
      });
      values.push(req.params.id, req.userId);

      db.prepare(`UPDATE ${table} SET ${sets} WHERE id = ? AND user_id = ?`).run(...values);
      const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(req.params.id);
      res.json(row);
    } catch (err) { res.status(500).json({ error: err.message }); }
  });

  r.delete('/:id', (req, res) => {
    try {
      const result = db.prepare(`DELETE FROM ${table} WHERE id = ? AND user_id = ?`).run(req.params.id, req.userId);
      if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
      res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
  });

  return r;
}

// Financial
router.use('/financial/accounts', crudRouter('financial_accounts'));
router.use('/financial/transactions', crudRouter('financial_transactions'));

// Career
router.use('/career/jobs', crudRouter('career_jobs'));
router.use('/career/applications', crudRouter('career_applications'));
router.use('/career/skills', crudRouter('career_skills'));

// Immigration
router.use('/immigration/status', crudRouter('immigration_status'));
router.use('/immigration/milestones', crudRouter('immigration_milestones'));
router.use('/immigration/documents', crudRouter('immigration_documents'));

// Ventures
router.use('/ventures', crudRouter('ventures'));
router.use('/ventures/milestones', crudRouter('venture_milestones'));
router.use('/ventures/metrics', crudRouter('venture_metrics'));

// Health
router.use('/health/logs', crudRouter('health_logs'));
router.use('/health/appointments', crudRouter('health_appointments'));
router.use('/health/streaks', crudRouter('health_streaks'));

// Network
router.use('/network/contacts', crudRouter('contacts'));
router.use('/network/interactions', crudRouter('contact_interactions'));

// Market
router.use('/market/watchlist', crudRouter('market_watchlist'));
router.use('/market/feeds', crudRouter('market_feeds'));
router.use('/market/notes', crudRouter('market_notes'));

// Documents
router.use('/documents', crudRouter('documents'));

// Alerts
router.use('/alerts', crudRouter('alerts'));

// Summary endpoints for dashboard overview
router.get('/summary/financial', (req, res) => {
  try {
    const accounts = db.prepare('SELECT * FROM financial_accounts WHERE user_id = ?').all(req.userId);
    const recentTransactions = db.prepare(
      'SELECT * FROM financial_transactions WHERE user_id = ? ORDER BY date DESC LIMIT 10'
    ).all(req.userId);
    const monthlySpending = db.prepare(`
      SELECT strftime('%Y-%m', date) as month, type, SUM(amount) as total
      FROM financial_transactions WHERE user_id = ?
      GROUP BY month, type ORDER BY month DESC LIMIT 12
    `).all(req.userId);

    const assets = accounts.filter(a => !['credit', 'liability'].includes(a.type)).reduce((s, a) => s + a.balance, 0);
    const liabilities = accounts.filter(a => ['credit', 'liability'].includes(a.type)).reduce((s, a) => s + Math.abs(a.balance), 0);

    res.json({ accounts, recentTransactions, monthlySpending, netWorth: assets - liabilities, assets, liabilities });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/summary/all', (req, res) => {
  try {
    const accounts = db.prepare('SELECT * FROM financial_accounts WHERE user_id = ?').all(req.userId);
    const assets = accounts.filter(a => !['credit', 'liability'].includes(a.type)).reduce((s, a) => s + a.balance, 0);
    const liabilities = accounts.filter(a => ['credit', 'liability'].includes(a.type)).reduce((s, a) => s + Math.abs(a.balance), 0);

    const currentJob = db.prepare('SELECT * FROM career_jobs WHERE user_id = ? AND is_current = 1').get(req.userId);
    const activeApps = db.prepare("SELECT COUNT(*) as count FROM career_applications WHERE user_id = ? AND status NOT IN ('rejected', 'accepted')").get(req.userId);

    const ventures = db.prepare('SELECT * FROM ventures WHERE user_id = ?').all(req.userId);
    const contacts = db.prepare('SELECT COUNT(*) as count FROM contacts WHERE user_id = ?').get(req.userId);
    const alerts = db.prepare('SELECT * FROM alerts WHERE user_id = ? AND read = 0 ORDER BY created_at DESC LIMIT 5').all(req.userId);

    const immigrationStatus = db.prepare('SELECT * FROM immigration_status WHERE user_id = ?').get(req.userId);
    const upcomingDeadlines = db.prepare(
      "SELECT * FROM immigration_milestones WHERE user_id = ? AND completed = 0 AND date >= date('now') ORDER BY date ASC LIMIT 5"
    ).all(req.userId);

    const healthToday = db.prepare("SELECT * FROM health_logs WHERE user_id = ? AND date = date('now')").get(req.userId);
    const streaks = db.prepare('SELECT * FROM health_streaks WHERE user_id = ?').all(req.userId);

    res.json({
      financial: { netWorth: assets - liabilities, assets, liabilities, accountCount: accounts.length },
      career: { currentJob, activeApplications: activeApps?.count || 0 },
      immigration: { status: immigrationStatus, upcomingDeadlines },
      ventures: { count: ventures.length, active: ventures.filter(v => v.status === 'active').length },
      network: { contactCount: contacts?.count || 0 },
      health: { today: healthToday, streaks },
      alerts,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
