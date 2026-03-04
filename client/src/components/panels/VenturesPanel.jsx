import React, { useEffect, useState } from 'react';
import { Rocket, Trash2, TrendingUp } from 'lucide-react';
import { useVenturesStore } from '../../stores/dashboardStore.js';
import { PanelWrapper, EmptyState } from '../shared/PanelWrapper.jsx';
import Modal from '../shared/Modal.jsx';

const STATUS_COLORS = {
  idea: 'text-pds-text-dim',
  active: 'text-pds-green',
  paused: 'text-pds-amber',
  completed: 'text-pds-cyan',
  abandoned: 'text-pds-red',
};

export default function VenturesPanel() {
  const { projects, loading, fetch, addProject, updateProject, removeProject } = useVenturesStore();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => { fetch(); }, [fetch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await addProject(form);
    setModal(null);
    setForm({});
  };

  const activeProjects = projects.filter(p => p.status === 'active');
  const totalMrr = projects.reduce((s, p) => s + (p.mrr || 0), 0);

  return (
    <PanelWrapper title="Venture Tracker" icon={Rocket} loading={loading} onAdd={() => setModal('project')} addLabel="New Project">
      {projects.length === 0 ? (
        <EmptyState icon={Rocket} message="No ventures tracked" actionLabel="Add Project" onAction={() => { setModal('project'); setForm({ status: 'active' }); }} />
      ) : (
        <div className="space-y-4">
          {/* Overview */}
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center p-2 rounded bg-pds-bg">
              <div className="big-number text-xl text-pds-cyan">{projects.length}</div>
              <div className="data-label">Projects</div>
            </div>
            <div className="text-center p-2 rounded bg-pds-bg">
              <div className="big-number text-xl text-pds-green">{activeProjects.length}</div>
              <div className="data-label">Active</div>
            </div>
            <div className="text-center p-2 rounded bg-pds-bg">
              <div className="big-number text-xl text-pds-amber">${totalMrr.toLocaleString()}</div>
              <div className="data-label">MRR</div>
            </div>
          </div>

          {/* Project Cards */}
          <div className="space-y-2">
            {projects.map((project) => (
              <div key={project.id} className="p-3 rounded bg-pds-bg border border-pds-border group">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="text-sm font-semibold">{project.name}</div>
                    <span className={`text-[10px] font-medium uppercase ${STATUS_COLORS[project.status] || ''}`}>{project.status}</span>
                  </div>
                  <button onClick={() => removeProject(project.id)} className="opacity-0 group-hover:opacity-100 text-pds-text-dim hover:text-pds-red">
                    <Trash2 size={12} />
                  </button>
                </div>
                {project.description && <p className="text-xs text-pds-text-dim mb-2">{project.description}</p>}
                <div className="flex gap-4 text-xs">
                  {project.revenue > 0 && (
                    <div>
                      <span className="text-pds-text-dim">Revenue: </span>
                      <span className="text-pds-green font-mono">${project.revenue.toLocaleString()}</span>
                    </div>
                  )}
                  {project.mrr > 0 && (
                    <div>
                      <span className="text-pds-text-dim">MRR: </span>
                      <span className="text-pds-amber font-mono">${project.mrr.toLocaleString()}</span>
                    </div>
                  )}
                  {project.users_count > 0 && (
                    <div>
                      <span className="text-pds-text-dim">Users: </span>
                      <span className="text-pds-cyan font-mono">{project.users_count.toLocaleString()}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal open={modal === 'project'} onClose={() => setModal(null)} title="Add Project">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Project Name</label><input className="input-field" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label className="data-label block mb-1">Description</label><textarea className="input-field" rows="2" value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
          <div>
            <label className="data-label block mb-1">Status</label>
            <select className="input-field" value={form.status || 'active'} onChange={e => setForm({ ...form, status: e.target.value })}>
              {Object.keys(STATUS_COLORS).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="data-label block mb-1">Revenue</label><input className="input-field" type="number" step="0.01" value={form.revenue ?? ''} onChange={e => setForm({ ...form, revenue: parseFloat(e.target.value) || 0 })} /></div>
            <div><label className="data-label block mb-1">MRR</label><input className="input-field" type="number" step="0.01" value={form.mrr ?? ''} onChange={e => setForm({ ...form, mrr: parseFloat(e.target.value) || 0 })} /></div>
            <div><label className="data-label block mb-1">Users</label><input className="input-field" type="number" value={form.users_count ?? ''} onChange={e => setForm({ ...form, users_count: parseInt(e.target.value) || 0 })} /></div>
          </div>
          <button type="submit" className="btn-primary w-full">Add Project</button>
        </form>
      </Modal>
    </PanelWrapper>
  );
}
