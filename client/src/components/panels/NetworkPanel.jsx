import React, { useEffect, useState } from 'react';
import { Users, Trash2, MessageCircle, Clock } from 'lucide-react';
import { useNetworkStore } from '../../stores/dashboardStore.js';
import { PanelWrapper, EmptyState } from '../shared/PanelWrapper.jsx';
import Modal from '../shared/Modal.jsx';

function daysSince(dateStr) {
  if (!dateStr) return null;
  return Math.floor((new Date() - new Date(dateStr)) / (1000 * 60 * 60 * 24));
}

export default function NetworkPanel() {
  const { contacts, interactions, loading, fetch, addContact, updateContact, removeContact, addInteraction } = useNetworkStore();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => { fetch(); }, [fetch]);

  const staleContacts = contacts.filter(c => {
    const days = daysSince(c.last_contacted);
    return days === null || days > 30;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (modal === 'contact') await addContact(form);
    if (modal === 'interaction') {
      await addInteraction(form);
      // Update last_contacted on the contact
      if (form.contact_id) {
        await updateContact(form.contact_id, { last_contacted: form.date });
      }
    }
    setModal(null);
    setForm({});
  };

  return (
    <PanelWrapper title="Network & Relationships" icon={Users} loading={loading} onAdd={() => setModal('menu')}>
      {contacts.length === 0 ? (
        <EmptyState icon={Users} message="No contacts yet" actionLabel="Add Contact" onAction={() => { setModal('contact'); setForm({}); }} />
      ) : (
        <div className="space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-2">
            <div className="text-center p-2 rounded bg-pds-bg">
              <div className="font-mono text-xl font-bold text-pds-cyan">{contacts.length}</div>
              <div className="data-label">Contacts</div>
            </div>
            <div className="text-center p-2 rounded bg-pds-bg">
              <div className="font-mono text-xl font-bold text-pds-amber">{staleContacts.length}</div>
              <div className="data-label">Need Outreach</div>
            </div>
          </div>

          {/* Stale Contacts Warning */}
          {staleContacts.length > 0 && (
            <div>
              <div className="data-label mb-2 flex items-center gap-1">
                <Clock size={12} className="text-pds-amber" /> Reach Out
              </div>
              <div className="space-y-1">
                {staleContacts.slice(0, 3).map(c => {
                  const days = daysSince(c.last_contacted);
                  return (
                    <div key={c.id} className="flex items-center justify-between py-1.5 px-2 rounded bg-pds-amber/5 border border-pds-amber/20 text-xs">
                      <span>{c.name} <span className="text-pds-text-dim">({c.company || c.role || 'contact'})</span></span>
                      <span className="text-pds-amber font-mono">{days != null ? `${days}d ago` : 'Never'}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* All Contacts */}
          <div>
            <div className="data-label mb-2">Contacts</div>
            <div className="space-y-1">
              {contacts.map(c => (
                <div key={c.id} className="flex items-center justify-between py-1.5 px-2 rounded bg-pds-bg text-xs group">
                  <div>
                    <span className="text-pds-text font-medium">{c.name}</span>
                    {c.role && <span className="text-pds-text-dim ml-1">— {c.role}</span>}
                    {c.company && <span className="text-pds-text-dim ml-1">@ {c.company}</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { setModal('interaction'); setForm({ contact_id: c.id, date: new Date().toISOString().split('T')[0], type: 'meeting' }); }}
                      className="opacity-0 group-hover:opacity-100 text-pds-text-dim hover:text-pds-cyan"
                    >
                      <MessageCircle size={12} />
                    </button>
                    <button onClick={() => removeContact(c.id)} className="opacity-0 group-hover:opacity-100 text-pds-text-dim hover:text-pds-red">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Interactions */}
          {interactions.length > 0 && (
            <div>
              <div className="data-label mb-2">Recent Interactions</div>
              <div className="space-y-1">
                {interactions.slice(0, 5).map(i => {
                  const contact = contacts.find(c => c.id === i.contact_id);
                  return (
                    <div key={i.id} className="text-xs py-1 flex justify-between">
                      <span>
                        <span className="text-pds-cyan">{contact?.name || 'Unknown'}</span>
                        <span className="text-pds-text-dim ml-1">— {i.type}: {i.context || i.notes}</span>
                      </span>
                      <span className="text-pds-text-dim font-mono">{i.date}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={modal === 'menu'} onClose={() => setModal(null)} title="Network Actions">
        <div className="space-y-2">
          <button onClick={() => { setModal('contact'); setForm({}); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Add Contact</button>
          <button onClick={() => { setModal('interaction'); setForm({ date: new Date().toISOString().split('T')[0], type: 'meeting' }); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Log Interaction</button>
        </div>
      </Modal>

      <Modal open={modal === 'contact'} onClose={() => setModal(null)} title="Add Contact">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Name</label><input className="input-field" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="data-label block mb-1">Role / Title</label><input className="input-field" value={form.role || ''} onChange={e => setForm({ ...form, role: e.target.value })} /></div>
            <div><label className="data-label block mb-1">Company</label><input className="input-field" value={form.company || ''} onChange={e => setForm({ ...form, company: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="data-label block mb-1">Email</label><input className="input-field" type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
            <div><label className="data-label block mb-1">Phone</label><input className="input-field" value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <div><label className="data-label block mb-1">Notes</label><textarea className="input-field" rows="2" value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} /></div>
          <button type="submit" className="btn-primary w-full">Add Contact</button>
        </form>
      </Modal>

      <Modal open={modal === 'interaction'} onClose={() => setModal(null)} title="Log Interaction">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="data-label block mb-1">Contact</label>
            <select className="input-field" value={form.contact_id || ''} onChange={e => setForm({ ...form, contact_id: e.target.value })} required>
              <option value="">Select contact...</option>
              {contacts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="data-label block mb-1">Type</label>
              <select className="input-field" value={form.type || 'meeting'} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="meeting">Meeting</option><option value="call">Call</option><option value="email">Email</option><option value="message">Message</option><option value="other">Other</option>
              </select>
            </div>
            <div><label className="data-label block mb-1">Date</label><input className="input-field" type="date" value={form.date || ''} onChange={e => setForm({ ...form, date: e.target.value })} /></div>
          </div>
          <div><label className="data-label block mb-1">Context / Notes</label><textarea className="input-field" rows="2" value={form.context || ''} onChange={e => setForm({ ...form, context: e.target.value })} /></div>
          <button type="submit" className="btn-primary w-full">Log Interaction</button>
        </form>
      </Modal>
    </PanelWrapper>
  );
}
