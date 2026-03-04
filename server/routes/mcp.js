import { Router } from 'express';
import { listServers, addServer, removeServer, testConnection, updateServerStatus } from '../services/mcp.js';

const router = Router();

router.get('/servers', (req, res) => {
  try {
    const servers = listServers(req.userId);
    res.json(servers.map(s => ({ ...s, config: JSON.parse(s.config || '{}') })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/servers', (req, res) => {
  try {
    const { name, url, config } = req.body;
    if (!name || !url) return res.status(400).json({ error: 'Name and URL required' });
    const server = addServer(req.userId, { name, url, config });
    res.status(201).json(server);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/servers/:id/test', async (req, res) => {
  try {
    const servers = listServers(req.userId);
    const server = servers.find(s => s.id === req.params.id);
    if (!server) return res.status(404).json({ error: 'Server not found' });

    const result = await testConnection(server.url);
    const newStatus = result.success ? 'connected' : 'error';
    updateServerStatus(server.id, newStatus);

    res.json({ ...result, status: newStatus });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/servers/:id', (req, res) => {
  try {
    removeServer(req.userId, req.params.id);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
