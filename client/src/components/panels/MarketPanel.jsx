import React, { useEffect, useState } from 'react';
import { Globe, Trash2, Rss, Eye } from 'lucide-react';
import { useMarketStore } from '../../stores/dashboardStore.js';
import { PanelWrapper, EmptyState } from '../shared/PanelWrapper.jsx';
import Modal from '../shared/Modal.jsx';

export default function MarketPanel() {
  const { watchlist, feeds, notes, loading, fetch, addToWatchlist, removeFromWatchlist, addFeed, removeFeed, addNote, removeNote } = useMarketStore();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => { fetch(); }, [fetch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (modal === 'watchlist') await addToWatchlist(form);
    if (modal === 'feed') await addFeed(form);
    if (modal === 'note') await addNote(form);
    setModal(null);
    setForm({});
  };

  return (
    <PanelWrapper title="Market & World Intel" icon={Globe} loading={loading} onAdd={() => setModal('menu')}>
      {watchlist.length === 0 && notes.length === 0 ? (
        <EmptyState icon={Globe} message="No market intel yet" actionLabel="Add to Watchlist" onAction={() => { setModal('watchlist'); setForm({ type: 'stock' }); }} />
      ) : (
        <div className="space-y-4">
          {/* Watchlist */}
          {watchlist.length > 0 && (
            <div>
              <div className="data-label mb-2">Watchlist</div>
              <div className="space-y-1">
                {watchlist.map(w => (
                  <div key={w.id} className="flex items-center justify-between py-1.5 px-2 rounded bg-pds-bg text-xs group">
                    <div className="flex items-center gap-2">
                      <Eye size={12} className="text-pds-text-dim" />
                      <span className="font-mono font-semibold text-pds-cyan">{w.symbol}</span>
                      <span className="text-pds-text-dim">{w.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-pds-surface-light text-pds-text-dim">{w.type}</span>
                    </div>
                    <button onClick={() => removeFromWatchlist(w.id)} className="opacity-0 group-hover:opacity-100 text-pds-text-dim hover:text-pds-red">
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* RSS Feeds */}
          {feeds.length > 0 && (
            <div>
              <div className="data-label mb-2">News Feeds</div>
              <div className="space-y-1">
                {feeds.map(f => (
                  <div key={f.id} className="flex items-center justify-between py-1.5 px-2 rounded bg-pds-bg text-xs group">
                    <div className="flex items-center gap-2">
                      <Rss size={12} className="text-pds-amber" />
                      <span>{f.name}</span>
                    </div>
                    <button onClick={() => removeFeed(f.id)} className="opacity-0 group-hover:opacity-100 text-pds-text-dim hover:text-pds-red">
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Intel Notes */}
          {notes.length > 0 && (
            <div>
              <div className="data-label mb-2">Intel Notes</div>
              <div className="space-y-2">
                {notes.map(n => (
                  <div key={n.id} className="p-2 rounded bg-pds-bg text-xs group">
                    <div className="flex justify-between items-start">
                      <span className="font-semibold">{n.title}</span>
                      <button onClick={() => removeNote(n.id)} className="opacity-0 group-hover:opacity-100 text-pds-text-dim hover:text-pds-red">
                        <Trash2 size={12} />
                      </button>
                    </div>
                    {n.content && <p className="text-pds-text-dim mt-1">{n.content}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={modal === 'menu'} onClose={() => setModal(null)} title="Add Market Intel">
        <div className="space-y-2">
          <button onClick={() => { setModal('watchlist'); setForm({ type: 'stock' }); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Add to Watchlist</button>
          <button onClick={() => { setModal('feed'); setForm({ type: 'rss', enabled: 1 }); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Add News Feed</button>
          <button onClick={() => { setModal('note'); setForm({}); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Add Intel Note</button>
        </div>
      </Modal>

      <Modal open={modal === 'watchlist'} onClose={() => setModal(null)} title="Add to Watchlist">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Symbol</label><input className="input-field" placeholder="AAPL, BTC, etc." value={form.symbol || ''} onChange={e => setForm({ ...form, symbol: e.target.value.toUpperCase() })} required /></div>
          <div><label className="data-label block mb-1">Name</label><input className="input-field" placeholder="Apple Inc." value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
          <div>
            <label className="data-label block mb-1">Type</label>
            <select className="input-field" value={form.type || 'stock'} onChange={e => setForm({ ...form, type: e.target.value })}>
              <option value="stock">Stock</option><option value="crypto">Crypto</option><option value="competitor">Competitor</option>
            </select>
          </div>
          <button type="submit" className="btn-primary w-full">Add to Watchlist</button>
        </form>
      </Modal>

      <Modal open={modal === 'feed'} onClose={() => setModal(null)} title="Add News Feed">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Feed Name</label><input className="input-field" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label className="data-label block mb-1">URL</label><input className="input-field" type="url" placeholder="https://..." value={form.url || ''} onChange={e => setForm({ ...form, url: e.target.value })} required /></div>
          <button type="submit" className="btn-primary w-full">Add Feed</button>
        </form>
      </Modal>

      <Modal open={modal === 'note'} onClose={() => setModal(null)} title="Add Intel Note">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Title</label><input className="input-field" value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} required /></div>
          <div><label className="data-label block mb-1">Content</label><textarea className="input-field" rows="4" value={form.content || ''} onChange={e => setForm({ ...form, content: e.target.value })} /></div>
          <button type="submit" className="btn-primary w-full">Add Note</button>
        </form>
      </Modal>
    </PanelWrapper>
  );
}
