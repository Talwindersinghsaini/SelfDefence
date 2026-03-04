import Anthropic from '@anthropic-ai/sdk';
import db from '../db/index.js';

const client = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

const SYSTEM_PROMPT = `You are the AI analyst embedded in the Personal Defense System — a Palantir-grade personal intelligence dashboard. You are a strategic advisor helping the user understand and optimize their life across multiple domains.

Your role:
- Analyze the user's data across financial, career, immigration, health, network, venture, and market domains
- Provide strategic insights and cross-domain analysis
- Flag risks, anomalies, and upcoming deadlines
- Draft content when asked (emails, plans, checklists)
- Be direct, precise, and data-driven in your responses
- When referencing data, cite specific numbers and dates
- Proactively suggest actions when you see opportunities or risks

Style: Concise, professional, strategic. Think intelligence analyst, not chatbot.`;

function gatherUserContext(userId) {
  const ctx = {};

  try {
    const accounts = db.prepare('SELECT * FROM financial_accounts WHERE user_id = ?').all(userId);
    const recentTx = db.prepare('SELECT * FROM financial_transactions WHERE user_id = ? ORDER BY date DESC LIMIT 20').all(userId);
    const assets = accounts.filter(a => !['credit', 'liability'].includes(a.type)).reduce((s, a) => s + a.balance, 0);
    const liabilities = accounts.filter(a => ['credit', 'liability'].includes(a.type)).reduce((s, a) => s + Math.abs(a.balance), 0);
    ctx.financial = { accounts, recentTransactions: recentTx, netWorth: assets - liabilities };
  } catch { ctx.financial = {}; }

  try {
    ctx.career = {
      currentJob: db.prepare('SELECT * FROM career_jobs WHERE user_id = ? AND is_current = 1').get(userId),
      applications: db.prepare('SELECT * FROM career_applications WHERE user_id = ? ORDER BY date_applied DESC LIMIT 10').all(userId),
      skills: db.prepare('SELECT * FROM career_skills WHERE user_id = ?').all(userId),
    };
  } catch { ctx.career = {}; }

  try {
    ctx.immigration = {
      status: db.prepare('SELECT * FROM immigration_status WHERE user_id = ?').get(userId),
      milestones: db.prepare('SELECT * FROM immigration_milestones WHERE user_id = ? ORDER BY date ASC').all(userId),
    };
  } catch { ctx.immigration = {}; }

  try {
    ctx.ventures = db.prepare('SELECT * FROM ventures WHERE user_id = ?').all(userId);
  } catch { ctx.ventures = []; }

  try {
    ctx.health = {
      recentLogs: db.prepare('SELECT * FROM health_logs WHERE user_id = ? ORDER BY date DESC LIMIT 7').all(userId),
      streaks: db.prepare('SELECT * FROM health_streaks WHERE user_id = ?').all(userId),
    };
  } catch { ctx.health = {}; }

  try {
    ctx.network = {
      contacts: db.prepare('SELECT * FROM contacts WHERE user_id = ? ORDER BY last_contacted ASC').all(userId),
    };
  } catch { ctx.network = {}; }

  return ctx;
}

export async function chat(userId, messages, conversationId) {
  if (!client) {
    throw new Error('ANTHROPIC_API_KEY not configured. Add it to your .env file.');
  }

  const context = gatherUserContext(userId);
  const contextStr = JSON.stringify(context, null, 2);

  const systemPrompt = `${SYSTEM_PROMPT}

Current dashboard data for this user:
${contextStr}

Today's date: ${new Date().toISOString().split('T')[0]}`;

  // Store user message
  if (conversationId) {
    const { v4: uuid } = await import('uuid');
    const lastMsg = messages[messages.length - 1];
    if (lastMsg && lastMsg.role === 'user') {
      db.prepare('INSERT INTO ai_messages (id, conversation_id, user_id, role, content) VALUES (?, ?, ?, ?, ?)').run(
        uuid(), conversationId, userId, 'user', lastMsg.content
      );
    }
  }

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: systemPrompt,
    messages: messages.map(m => ({ role: m.role, content: m.content })),
  });

  const assistantMessage = response.content[0].text;

  // Store assistant response
  if (conversationId) {
    const { v4: uuid } = await import('uuid');
    db.prepare('INSERT INTO ai_messages (id, conversation_id, user_id, role, content) VALUES (?, ?, ?, ?, ?)').run(
      uuid(), conversationId, userId, 'assistant', assistantMessage
    );
  }

  return assistantMessage;
}

export async function streamChat(userId, messages, conversationId, onChunk) {
  if (!client) {
    throw new Error('ANTHROPIC_API_KEY not configured. Add it to your .env file.');
  }

  const context = gatherUserContext(userId);
  const contextStr = JSON.stringify(context, null, 2);

  const systemPrompt = `${SYSTEM_PROMPT}

Current dashboard data for this user:
${contextStr}

Today's date: ${new Date().toISOString().split('T')[0]}`;

  // Store user message
  if (conversationId) {
    const { v4: uuid } = await import('uuid');
    const lastMsg = messages[messages.length - 1];
    if (lastMsg && lastMsg.role === 'user') {
      db.prepare('INSERT INTO ai_messages (id, conversation_id, user_id, role, content) VALUES (?, ?, ?, ?, ?)').run(
        uuid(), conversationId, userId, 'user', lastMsg.content
      );
    }
  }

  const stream = client.messages.stream({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: systemPrompt,
    messages: messages.map(m => ({ role: m.role, content: m.content })),
  });

  let fullResponse = '';

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      fullResponse += event.delta.text;
      onChunk(event.delta.text);
    }
  }

  // Store assistant response
  if (conversationId) {
    const { v4: uuid } = await import('uuid');
    db.prepare('INSERT INTO ai_messages (id, conversation_id, user_id, role, content) VALUES (?, ?, ?, ?, ?)').run(
      uuid(), conversationId, userId, 'assistant', fullResponse
    );
  }

  return fullResponse;
}

export async function generateBriefing(userId) {
  const messages = [{ role: 'user', content: 'Generate my daily intelligence briefing. Cover all active domains with key metrics, upcoming deadlines, anomalies, and recommended actions. Be concise but comprehensive.' }];
  return chat(userId, messages, null);
}
