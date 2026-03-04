import React, { useEffect, useState } from 'react';
import { FileText, Trash2, Lock, Search } from 'lucide-react';
import { PanelWrapper, EmptyState } from '../shared/PanelWrapper.jsx';
import Modal from '../shared/Modal.jsx';
import * as api from '../../services/api.js';

const CATEGORIES = ['general', 'financial', 'legal', 'medical', 'identity', 'property', 'other'];

export default function DocumentsPanel() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [search, setSearch] = useState('');

  const fetchDocs = async () => {
    setLoading(true);
    try { const docs = await api.documents.list(); setDocuments(docs); } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchDocs(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.documents.create({
      ...form,
      filename: form.original_name || 'document',
      original_name: form.original_name || 'document',
      tags: form.tags ? JSON.stringify(form.tags.split(',').map(t => t.trim())) : '[]',
    });
    setModal(null);
    setForm({});
    fetchDocs();
  };

  const handleRemove = async (id) => {
    await api.documents.remove(id);
    fetchDocs();
  };

  const filtered = documents.filter(d =>
    !search || d.original_name.toLowerCase().includes(search.toLowerCase()) || d.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PanelWrapper title="Documents Vault" icon={FileText} loading={loading} onAdd={() => { setModal('doc'); setForm({ category: 'general', is_sensitive: 0 }); }} addLabel="Add Doc">
      {documents.length === 0 ? (
        <EmptyState icon={FileText} message="No documents stored" actionLabel="Add Document" onAction={() => { setModal('doc'); setForm({ category: 'general', is_sensitive: 0 }); }} />
      ) : (
        <div className="space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-pds-text-dim" />
            <input
              type="text"
              placeholder="Search documents..."
              className="input-field pl-8 text-xs"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* Category counts */}
          <div className="flex flex-wrap gap-1">
            {CATEGORIES.map(cat => {
              const count = documents.filter(d => d.category === cat).length;
              if (count === 0) return null;
              return (
                <span key={cat} className="px-2 py-0.5 rounded text-[10px] bg-pds-surface-light text-pds-text-dim border border-pds-border">
                  {cat}: {count}
                </span>
              );
            })}
          </div>

          {/* Document list */}
          <div className="space-y-1">
            {filtered.map(doc => (
              <div key={doc.id} className="flex items-center justify-between py-1.5 px-2 rounded bg-pds-bg text-xs group">
                <div className="flex items-center gap-2 min-w-0">
                  {doc.is_sensitive ? <Lock size={12} className="text-pds-amber flex-shrink-0" /> : <FileText size={12} className="text-pds-text-dim flex-shrink-0" />}
                  <span className="truncate">{doc.original_name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-pds-surface-light text-pds-text-dim flex-shrink-0">{doc.category}</span>
                </div>
                <button onClick={() => handleRemove(doc.id)} className="opacity-0 group-hover:opacity-100 text-pds-text-dim hover:text-pds-red flex-shrink-0 ml-2">
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal open={modal === 'doc'} onClose={() => setModal(null)} title="Add Document Record">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Document Name</label><input className="input-field" value={form.original_name || ''} onChange={e => setForm({ ...form, original_name: e.target.value })} required /></div>
          <div>
            <label className="data-label block mb-1">Category</label>
            <select className="input-field" value={form.category || 'general'} onChange={e => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div><label className="data-label block mb-1">Tags (comma-separated)</label><input className="input-field" placeholder="tax, 2024, w2" value={form.tags || ''} onChange={e => setForm({ ...form, tags: e.target.value })} /></div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.is_sensitive === 1} onChange={e => setForm({ ...form, is_sensitive: e.target.checked ? 1 : 0 })} className="accent-pds-amber" />
            <span className="text-xs">Sensitive / Encrypted</span>
          </label>
          <button type="submit" className="btn-primary w-full">Add Document</button>
        </form>
      </Modal>
    </PanelWrapper>
  );
}
