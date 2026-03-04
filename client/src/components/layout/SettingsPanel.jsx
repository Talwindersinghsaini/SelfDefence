import React, { useEffect, useState } from 'react';
import { X, Plug, Server, TestTube, Trash2, ToggleLeft, ToggleRight, Plus } from 'lucide-react';
import { useDashboardStore } from '../../stores/dashboardStore.js';
import { useAuthStore } from '../../stores/authStore.js';
import { mcp, integrations } from '../../services/api.js';
import Modal from '../shared/Modal.jsx';

const PANEL_OPTIONS = [
  { id: 'financial', label: 'Financial Command' },
  { id: 'career', label: 'Career & Income' },
  { id: 'immigration', label: 'Immigration / Legal' },
  { id: 'ventures', label: 'Venture Tracker' },
  { id: 'health', label: 'Health & Wellness' },
  { id: 'network', label: 'Network & Relationships' },
  { id: 'market', label: 'Market & World Intel' },
  { id: 'documents', label: 'Documents Vault' },
];

export default function SettingsPanel() {
  const { settingsOpen, closeSettings } = useDashboardStore();
  const { user, updateProfile } = useAuthStore();
  const [tab, setTab] = useState('panels');
  const [servers, setServers] = useState([]);
  const [intList, setIntList] = useState([]);
  const [intTypes, setIntTypes] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [testing, setTesting] = useState(null);

  useEffect(() => {
    if (settingsOpen) {
      loadMcp();
      loadIntegrations();
    }
  }, [settingsOpen]);

  const loadMcp = async () => {
    try { setServers(await mcp.servers()); } catch {}
  };

  const loadIntegrations = async () => {
    try {
      setIntList(await integrations.list());
      setIntTypes(await integrations.types());
    } catch {}
  };

  const handleAddServer = async (e) => {
    e.preventDefault();
    await mcp.addServer(form);
    setModal(null);
    setForm({});
    loadMcp();
  };

  const handleTestServer = async (id) => {
    setTesting(id);
    try {
      await mcp.testServer(id);
    } catch {}
    setTesting(null);
    loadMcp();
  };

  const handleRemoveServer = async (id) => {
    await mcp.removeServer(id);
    loadMcp();
  };

  const handleAddIntegration = async (e) => {
    e.preventDefault();
    await integrations.create(form);
    setModal(null);
    setForm({});
    loadIntegrations();
  };

  const handleToggleIntegration = async (int) => {
    await integrations.update(int.id, { enabled: !int.enabled });
    loadIntegrations();
  };

  const handleRemoveIntegration = async (id) => {
    await integrations.remove(id);
    loadIntegrations();
  };

  const togglePanel = async (panelId) => {
    const current = user?.active_panels || [];
    const updated = current.includes(panelId) ? current.filter(p => p !== panelId) : [...current, panelId];
    await updateProfile({ active_panels: updated });
  };

  if (!settingsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={closeSettings} />
      <div className="relative bg-pds-surface border border-pds-border rounded-lg shadow-xl w-full max-w-3xl max-h-[80vh] flex flex-col animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-pds-border">
          <h2 className="font-heading font-semibold text-sm uppercase tracking-wider">System Settings</h2>
          <button onClick={closeSettings} className="text-pds-text-dim hover:text-pds-text"><X size={18} /></button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-pds-border px-5">
          {[
            { id: 'panels', label: 'Active Panels' },
            { id: 'mcp', label: 'MCP Servers' },
            { id: 'integrations', label: 'Integrations' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors ${
                tab === t.id ? 'text-pds-cyan border-b-2 border-pds-cyan' : 'text-pds-text-dim hover:text-pds-text'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* Active Panels */}
          {tab === 'panels' && (
            <div className="space-y-2">
              <p className="text-xs text-pds-text-dim mb-4">Toggle which intelligence panels appear on your dashboard.</p>
              {PANEL_OPTIONS.map(p => {
                const active = user?.active_panels?.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => togglePanel(p.id)}
                    className={`w-full flex items-center justify-between p-3 rounded border text-sm transition-all ${
                      active ? 'border-pds-cyan/30 bg-pds-cyan/5' : 'border-pds-border bg-pds-bg'
                    }`}
                  >
                    <span>{p.label}</span>
                    {active ? <ToggleRight size={20} className="text-pds-cyan" /> : <ToggleLeft size={20} className="text-pds-text-dim" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* MCP Servers */}
          {tab === 'mcp' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs text-pds-text-dim">Connect MCP servers to extend AI capabilities.</p>
                <button onClick={() => { setModal('mcp'); setForm({}); }} className="btn-primary text-xs">
                  <Plus size={14} className="inline mr-1" /> Add Server
                </button>
              </div>

              {servers.length === 0 ? (
                <div className="text-center py-8 text-pds-text-dim text-sm">
                  <Server size={32} className="mx-auto mb-2 opacity-30" />
                  No MCP servers connected
                </div>
              ) : (
                <div className="space-y-2">
                  {servers.map(s => (
                    <div key={s.id} className="p-3 rounded bg-pds-bg border border-pds-border flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <div className={`status-dot ${s.status === 'connected' ? 'status-dot-green' : s.status === 'error' ? 'status-dot-red' : 'status-dot-amber'}`} />
                          <span className="text-sm font-medium">{s.name}</span>
                        </div>
                        <div className="text-xs text-pds-text-dim mt-0.5 font-mono">{s.url}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleTestServer(s.id)}
                          disabled={testing === s.id}
                          className="text-xs text-pds-cyan hover:text-pds-cyan/80 flex items-center gap-1"
                        >
                          <TestTube size={12} className={testing === s.id ? 'animate-spin' : ''} /> Test
                        </button>
                        <button onClick={() => handleRemoveServer(s.id)} className="text-pds-text-dim hover:text-pds-red">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Integrations */}
          {tab === 'integrations' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs text-pds-text-dim">Connect external services to your dashboard.</p>
                <button onClick={() => { setModal('integration'); setForm({}); }} className="btn-primary text-xs">
                  <Plus size={14} className="inline mr-1" /> Add Integration
                </button>
              </div>

              {intList.length === 0 ? (
                <div className="text-center py-8 text-pds-text-dim text-sm">
                  <Plug size={32} className="mx-auto mb-2 opacity-30" />
                  No integrations configured
                </div>
              ) : (
                <div className="space-y-2">
                  {intList.map(int => (
                    <div key={int.id} className="p-3 rounded bg-pds-bg border border-pds-border flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <div className={`status-dot ${int.enabled ? 'status-dot-green' : 'status-dot-amber'}`} />
                          <span className="text-sm font-medium">{int.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-pds-surface-light text-pds-text-dim">{int.type}</span>
                        </div>
                        {int.last_sync && <div className="text-[10px] text-pds-text-dim mt-0.5">Last sync: {new Date(int.last_sync).toLocaleString()}</div>}
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleToggleIntegration(int)}>
                          {int.enabled ? <ToggleRight size={20} className="text-pds-green" /> : <ToggleLeft size={20} className="text-pds-text-dim" />}
                        </button>
                        <button onClick={() => handleRemoveIntegration(int.id)} className="text-pds-text-dim hover:text-pds-red">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* MCP Modal */}
        <Modal open={modal === 'mcp'} onClose={() => setModal(null)} title="Add MCP Server">
          <form onSubmit={handleAddServer} className="space-y-3">
            <div><label className="data-label block mb-1">Server Name</label><input className="input-field" placeholder="e.g. Google Calendar" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
            <div><label className="data-label block mb-1">Server URL</label><input className="input-field" type="url" placeholder="https://mcp-server.example.com" value={form.url || ''} onChange={e => setForm({ ...form, url: e.target.value })} required /></div>
            <button type="submit" className="btn-primary w-full">Add Server</button>
          </form>
        </Modal>

        {/* Integration Modal */}
        <Modal open={modal === 'integration'} onClose={() => setModal(null)} title="Add Integration">
          <form onSubmit={handleAddIntegration} className="space-y-3">
            <div>
              <label className="data-label block mb-1">Type</label>
              <select className="input-field" value={form.type || ''} onChange={e => setForm({ ...form, type: e.target.value, name: intTypes.find(t => t.type === e.target.value)?.name || '' })} required>
                <option value="">Select...</option>
                {intTypes.map(t => <option key={t.type} value={t.type}>{t.name} — {t.description}</option>)}
              </select>
            </div>
            <div><label className="data-label block mb-1">Display Name</label><input className="input-field" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
            <div><label className="data-label block mb-1">API Key / Config</label><input className="input-field" type="password" placeholder="API key (stored locally)" value={form.apiKey || ''} onChange={e => setForm({ ...form, config: { apiKey: e.target.value } })} /></div>
            <button type="submit" className="btn-primary w-full">Add Integration</button>
          </form>
        </Modal>
      </div>
    </div>
  );
}
