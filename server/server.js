import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { authMiddleware } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import panelRoutes from './routes/panels.js';
import aiRoutes from './routes/ai.js';
import mcpRoutes from './routes/mcp.js';
import integrationRoutes from './routes/integrations.js';

// Initialize DB (runs schema)
import './db/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Public routes
app.post('/api/auth/register', authRoutes);
app.post('/api/auth/login', authRoutes);

// Webhook receiver (public)
app.post('/api/integrations/webhook/:userId', integrationRoutes);

// Protected routes
app.use('/api/auth', authMiddleware, authRoutes);
app.use('/api/panels', authMiddleware, panelRoutes);
app.use('/api/ai', authMiddleware, aiRoutes);
app.use('/api/mcp', authMiddleware, mcpRoutes);
app.use('/api/integrations', authMiddleware, integrationRoutes);

// Serve static files in production
const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(clientDist, 'index.html'));
  }
});

app.listen(PORT, () => {
  console.log(`[PDS] Server running on port ${PORT}`);
});
