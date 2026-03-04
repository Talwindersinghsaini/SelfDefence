import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import db from '../db/index.js';
import { chat, streamChat, generateBriefing } from '../services/ai.js';

const router = Router();

// List conversations
router.get('/conversations', (req, res) => {
  try {
    const conversations = db.prepare(
      'SELECT * FROM ai_conversations WHERE user_id = ? ORDER BY created_at DESC'
    ).all(req.userId);
    res.json(conversations);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Create conversation
router.post('/conversations', (req, res) => {
  try {
    const id = uuid();
    const title = req.body.title || 'New Conversation';
    db.prepare('INSERT INTO ai_conversations (id, user_id, title) VALUES (?, ?, ?)').run(id, req.userId, title);
    res.status(201).json({ id, user_id: req.userId, title });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get conversation messages
router.get('/conversations/:id/messages', (req, res) => {
  try {
    const messages = db.prepare(
      'SELECT * FROM ai_messages WHERE conversation_id = ? AND user_id = ? ORDER BY created_at ASC'
    ).all(req.params.id, req.userId);
    res.json(messages);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Chat (non-streaming)
router.post('/chat', async (req, res) => {
  try {
    const { messages, conversationId } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array required' });
    }
    const response = await chat(req.userId, messages, conversationId);
    res.json({ response });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Chat (streaming via SSE)
router.post('/chat/stream', async (req, res) => {
  try {
    const { messages, conversationId } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array required' });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    await streamChat(req.userId, messages, conversationId, (chunk) => {
      res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
    });

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    } else {
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    }
  }
});

// Daily briefing
router.get('/briefing', async (req, res) => {
  try {
    const briefing = await generateBriefing(req.userId);
    res.json({ briefing });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete conversation
router.delete('/conversations/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM ai_messages WHERE conversation_id = ? AND user_id = ?').run(req.params.id, req.userId);
    db.prepare('DELETE FROM ai_conversations WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
