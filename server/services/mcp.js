import { v4 as uuid } from 'uuid';
import db from '../db/index.js';

// MCP Server management
export function listServers(userId) {
  return db.prepare('SELECT * FROM mcp_servers WHERE user_id = ? ORDER BY created_at DESC').all(userId);
}

export function addServer(userId, { name, url, config = {} }) {
  const id = uuid();
  db.prepare('INSERT INTO mcp_servers (id, user_id, name, url, config) VALUES (?, ?, ?, ?, ?)').run(
    id, userId, name, url, JSON.stringify(config)
  );
  return { id, user_id: userId, name, url, status: 'disconnected', config };
}

export function removeServer(userId, serverId) {
  return db.prepare('DELETE FROM mcp_servers WHERE id = ? AND user_id = ?').run(serverId, userId);
}

export function updateServerStatus(serverId, status) {
  db.prepare('UPDATE mcp_servers SET status = ? WHERE id = ?').run(status, serverId);
}

export async function testConnection(url) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    return { success: response.ok, status: response.status };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// Get MCP server configs for Claude API calls
export function getMcpServersForUser(userId) {
  const servers = db.prepare("SELECT * FROM mcp_servers WHERE user_id = ? AND status = 'connected'").all(userId);
  return servers.map(s => ({
    type: 'url',
    url: s.url,
    name: s.name,
  }));
}
