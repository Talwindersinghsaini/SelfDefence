import React, { useEffect, useState } from 'react';
import { Scale, Clock, FileCheck, AlertTriangle } from 'lucide-react';
import { useImmigrationStore } from '../../stores/dashboardStore.js';
import { PanelWrapper, EmptyState } from '../shared/PanelWrapper.jsx';
import Modal from '../shared/Modal.jsx';

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export default function ImmigrationPanel() {
  const { status, milestones, documents, loading, fetch, saveStatus, addMilestone, updateMilestone, addDocument, updateDocument } = useImmigrationStore();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => { fetch(); }, [fetch]);

  const visaDaysLeft = status?.expiry_date ? daysUntil(status.expiry_date) : null;
  const urgentDeadlines = milestones.filter(m => !m.completed && m.date && daysUntil(m.date) <= 30 && daysUntil(m.date) >= 0);

  const panelStatus = visaDaysLeft !== null && visaDaysLeft < 30 ? 'red' : visaDaysLeft !== null && visaDaysLeft < 90 ? 'amber' : 'green';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (modal === 'status') await saveStatus(form);
    if (modal === 'milestone') await addMilestone(form);
    if (modal === 'document') await addDocument(form);
    setModal(null);
    setForm({});
  };

  return (
    <PanelWrapper title="Immigration / Legal" icon={Scale} status={panelStatus} loading={loading} onAdd={() => setModal('menu')}>
      {!status && milestones.length === 0 ? (
        <EmptyState icon={Scale} message="No immigration data" actionLabel="Set Status" onAction={() => setModal('status')} />
      ) : (
        <div className="space-y-4">
          {/* Visa Status */}
          {status && (
            <div className="p-3 rounded bg-pds-bg border border-pds-border">
              <div className="flex justify-between items-start">
                <div>
                  <div className="data-label mb-0.5">Visa Type</div>
                  <div className="text-sm font-semibold">{status.visa_type || 'Not set'}</div>
                  <div className="text-xs text-pds-text-dim mt-0.5">Status: {status.status}</div>
                </div>
                {visaDaysLeft !== null && (
                  <div className="text-right">
                    <div className={`big-number ${visaDaysLeft < 30 ? 'text-pds-red' : visaDaysLeft < 90 ? 'text-pds-amber' : 'text-pds-cyan'}`}>
                      {visaDaysLeft}
                    </div>
                    <div className="data-label">Days Left</div>
                  </div>
                )}
              </div>
              {status.attorney_name && (
                <div className="mt-2 pt-2 border-t border-pds-border text-xs text-pds-text-dim">
                  Attorney: {status.attorney_name} {status.attorney_contact && `(${status.attorney_contact})`}
                </div>
              )}
            </div>
          )}

          {/* Urgent Deadlines */}
          {urgentDeadlines.length > 0 && (
            <div className="p-2 rounded bg-pds-red/10 border border-pds-red/30">
              <div className="flex items-center gap-1 text-pds-red text-xs font-semibold mb-1">
                <AlertTriangle size={12} /> Upcoming Deadlines
              </div>
              {urgentDeadlines.map(m => (
                <div key={m.id} className="text-xs flex justify-between py-0.5">
                  <span>{m.title}</span>
                  <span className="font-mono text-pds-red">{daysUntil(m.date)}d</span>
                </div>
              ))}
            </div>
          )}

          {/* Milestones */}
          {milestones.length > 0 && (
            <div>
              <div className="data-label mb-2">Milestones</div>
              <div className="space-y-1">
                {milestones.map(m => (
                  <div key={m.id} className="flex items-center gap-2 py-1 text-xs">
                    <button
                      onClick={() => updateMilestone(m.id, { completed: m.completed ? 0 : 1 })}
                      className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center ${
                        m.completed ? 'bg-pds-green border-pds-green text-black' : 'border-pds-text-dim'
                      }`}
                    >
                      {m.completed ? '✓' : ''}
                    </button>
                    <span className={m.completed ? 'line-through text-pds-text-dim' : ''}>{m.title}</span>
                    {m.date && <span className="ml-auto text-pds-text-dim font-mono">{m.date}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Documents */}
          {documents.length > 0 && (
            <div>
              <div className="data-label mb-2">Documents</div>
              <div className="space-y-1">
                {documents.map(d => (
                  <div key={d.id} className="flex items-center justify-between py-1 text-xs">
                    <div className="flex items-center gap-2">
                      <FileCheck size={12} className={d.status === 'approved' ? 'text-pds-green' : 'text-pds-text-dim'} />
                      <span>{d.name}</span>
                    </div>
                    <select
                      value={d.status}
                      onChange={(e) => updateDocument(d.id, { status: e.target.value })}
                      className="bg-transparent text-xs text-pds-text-dim cursor-pointer border-none outline-none"
                    >
                      <option value="pending">Pending</option>
                      <option value="obtained">Obtained</option>
                      <option value="submitted">Submitted</option>
                      <option value="approved">Approved</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={modal === 'menu'} onClose={() => setModal(null)} title="Add Immigration Data">
        <div className="space-y-2">
          <button onClick={() => { setModal('status'); setForm(status || {}); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Edit Visa Status</button>
          <button onClick={() => { setModal('milestone'); setForm({ type: 'deadline', completed: 0 }); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Add Milestone / Deadline</button>
          <button onClick={() => { setModal('document'); setForm({ status: 'pending' }); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Add Document</button>
        </div>
      </Modal>

      <Modal open={modal === 'status'} onClose={() => setModal(null)} title="Visa Status">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Visa Type</label><input className="input-field" placeholder="e.g. H-1B, O-1, Green Card" value={form.visa_type || ''} onChange={e => setForm({ ...form, visa_type: e.target.value })} /></div>
          <div><label className="data-label block mb-1">Status</label><input className="input-field" placeholder="Active, Pending, etc." value={form.status || ''} onChange={e => setForm({ ...form, status: e.target.value })} /></div>
          <div><label className="data-label block mb-1">Expiry Date</label><input className="input-field" type="date" value={form.expiry_date || ''} onChange={e => setForm({ ...form, expiry_date: e.target.value })} /></div>
          <div><label className="data-label block mb-1">Attorney Name</label><input className="input-field" value={form.attorney_name || ''} onChange={e => setForm({ ...form, attorney_name: e.target.value })} /></div>
          <div><label className="data-label block mb-1">Attorney Contact</label><input className="input-field" value={form.attorney_contact || ''} onChange={e => setForm({ ...form, attorney_contact: e.target.value })} /></div>
          <button type="submit" className="btn-primary w-full">Save Status</button>
        </form>
      </Modal>

      <Modal open={modal === 'milestone'} onClose={() => setModal(null)} title="Add Milestone">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Title</label><input className="input-field" value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} required /></div>
          <div><label className="data-label block mb-1">Date</label><input className="input-field" type="date" value={form.date || ''} onChange={e => setForm({ ...form, date: e.target.value })} /></div>
          <div><label className="data-label block mb-1">Type</label>
            <select className="input-field" value={form.type || 'deadline'} onChange={e => setForm({ ...form, type: e.target.value })}>
              <option value="deadline">Deadline</option><option value="filing">Filing</option><option value="approval">Approval</option><option value="other">Other</option>
            </select>
          </div>
          <button type="submit" className="btn-primary w-full">Add Milestone</button>
        </form>
      </Modal>

      <Modal open={modal === 'document'} onClose={() => setModal(null)} title="Add Document">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Document Name</label><input className="input-field" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label className="data-label block mb-1">Status</label>
            <select className="input-field" value={form.status || 'pending'} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="pending">Pending</option><option value="obtained">Obtained</option><option value="submitted">Submitted</option><option value="approved">Approved</option>
            </select>
          </div>
          <button type="submit" className="btn-primary w-full">Add Document</button>
        </form>
      </Modal>
    </PanelWrapper>
  );
}
