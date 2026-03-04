const BASE = '/api';

function getHeaders() {
  const token = localStorage.getItem('pds_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { ...getHeaders(), ...options.headers },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

// Auth
export const auth = {
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/auth/me'),
  updateProfile: (data) => request('/auth/me', { method: 'PUT', body: JSON.stringify(data) }),
};

// Generic panel CRUD
function panelApi(basePath) {
  return {
    list: () => request(`/panels${basePath}`),
    get: (id) => request(`/panels${basePath}/${id}`),
    create: (data) => request(`/panels${basePath}`, { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/panels${basePath}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/panels${basePath}/${id}`, { method: 'DELETE' }),
  };
}

// Panel APIs
export const financial = {
  accounts: panelApi('/financial/accounts'),
  transactions: panelApi('/financial/transactions'),
  summary: () => request('/panels/summary/financial'),
};

export const career = {
  jobs: panelApi('/career/jobs'),
  applications: panelApi('/career/applications'),
  skills: panelApi('/career/skills'),
};

export const immigration = {
  status: panelApi('/immigration/status'),
  milestones: panelApi('/immigration/milestones'),
  documents: panelApi('/immigration/documents'),
};

export const ventures = {
  projects: panelApi('/ventures'),
  milestones: panelApi('/ventures/milestones'),
  metrics: panelApi('/ventures/metrics'),
};

export const health = {
  logs: panelApi('/health/logs'),
  appointments: panelApi('/health/appointments'),
  streaks: panelApi('/health/streaks'),
};

export const network = {
  contacts: panelApi('/network/contacts'),
  interactions: panelApi('/network/interactions'),
};

export const market = {
  watchlist: panelApi('/market/watchlist'),
  feeds: panelApi('/market/feeds'),
  notes: panelApi('/market/notes'),
};

export const documents = panelApi('/documents');
export const alerts = panelApi('/alerts');

export const summary = {
  all: () => request('/panels/summary/all'),
};

// AI
export const ai = {
  conversations: () => request('/ai/conversations'),
  createConversation: (title) => request('/ai/conversations', { method: 'POST', body: JSON.stringify({ title }) }),
  messages: (convId) => request(`/ai/conversations/${convId}/messages`),
  chat: (messages, conversationId) => request('/ai/chat', { method: 'POST', body: JSON.stringify({ messages, conversationId }) }),
  deleteConversation: (id) => request(`/ai/conversations/${id}`, { method: 'DELETE' }),
  briefing: () => request('/ai/briefing'),
  streamChat: async (messages, conversationId, onChunk) => {
    const res = await fetch(`${BASE}/ai/chat/stream`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ messages, conversationId }),
    });
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') return;
          try {
            const parsed = JSON.parse(data);
            if (parsed.text) onChunk(parsed.text);
            if (parsed.error) throw new Error(parsed.error);
          } catch {}
        }
      }
    }
  },
};

// MCP
export const mcp = {
  servers: () => request('/mcp/servers'),
  addServer: (data) => request('/mcp/servers', { method: 'POST', body: JSON.stringify(data) }),
  testServer: (id) => request(`/mcp/servers/${id}/test`, { method: 'POST' }),
  removeServer: (id) => request(`/mcp/servers/${id}`, { method: 'DELETE' }),
};

// Integrations
export const integrations = {
  types: () => request('/integrations/types'),
  list: () => request('/integrations'),
  create: (data) => request('/integrations', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/integrations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/integrations/${id}`, { method: 'DELETE' }),
};
