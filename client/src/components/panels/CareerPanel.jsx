import React, { useEffect, useState } from 'react';
import { Briefcase, Trash2, ChevronDown } from 'lucide-react';
import { useCareerStore } from '../../stores/dashboardStore.js';
import { PanelWrapper, EmptyState } from '../shared/PanelWrapper.jsx';
import Modal from '../shared/Modal.jsx';

const STATUS_COLORS = {
  applied: 'text-pds-cyan',
  screening: 'text-pds-amber',
  interview: 'text-pds-amber',
  offer: 'text-pds-green',
  rejected: 'text-pds-red',
  accepted: 'text-pds-green',
};

export default function CareerPanel() {
  const { jobs, applications, skills, loading, fetch, addJob, addApplication, addSkill, updateApplication, removeJob, removeApplication, removeSkill } = useCareerStore();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => { fetch(); }, [fetch]);

  const currentJob = jobs.find(j => j.is_current);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (modal === 'job') await addJob(form);
    if (modal === 'application') await addApplication(form);
    if (modal === 'skill') await addSkill(form);
    setModal(null);
    setForm({});
  };

  return (
    <PanelWrapper title="Career & Income" icon={Briefcase} loading={loading} onAdd={() => setModal('menu')}>
      {!currentJob && jobs.length === 0 && applications.length === 0 ? (
        <EmptyState icon={Briefcase} message="No career data yet" actionLabel="Add Job" onAction={() => setModal('job')} />
      ) : (
        <div className="space-y-4">
          {/* Current Position */}
          {currentJob && (
            <div className="p-3 rounded bg-pds-bg border border-pds-cyan/20">
              <div className="data-label mb-1">Current Position</div>
              <div className="text-sm font-semibold">{currentJob.role}</div>
              <div className="text-xs text-pds-text-dim">{currentJob.company}</div>
              {currentJob.salary > 0 && (
                <div className="text-pds-green font-mono text-lg font-bold mt-1">
                  ${currentJob.salary.toLocaleString()}<span className="text-xs text-pds-text-dim">/yr</span>
                </div>
              )}
            </div>
          )}

          {/* Job Applications */}
          {applications.length > 0 && (
            <div>
              <div className="data-label mb-2">Applications ({applications.length})</div>
              <div className="space-y-1">
                {applications.slice(0, 8).map((app) => (
                  <div key={app.id} className="flex items-center justify-between py-1.5 px-2 rounded bg-pds-bg text-xs group">
                    <div>
                      <span className="text-pds-text">{app.role}</span>
                      <span className="text-pds-text-dim ml-1">@ {app.company}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={app.status}
                        onChange={(e) => updateApplication(app.id, { status: e.target.value })}
                        className={`bg-transparent text-xs font-medium ${STATUS_COLORS[app.status] || ''} cursor-pointer border-none outline-none`}
                      >
                        {Object.keys(STATUS_COLORS).map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button onClick={() => removeApplication(app.id)} className="opacity-0 group-hover:opacity-100 text-pds-text-dim hover:text-pds-red">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills */}
          {skills.length > 0 && (
            <div>
              <div className="data-label mb-2">Skills</div>
              <div className="flex flex-wrap gap-1">
                {skills.map((sk) => (
                  <span key={sk.id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-pds-cyan/10 text-pds-cyan border border-pds-cyan/20 group">
                    {sk.name}
                    <span className="text-pds-text-dim">{'●'.repeat(sk.proficiency)}</span>
                    <button onClick={() => removeSkill(sk.id)} className="opacity-0 group-hover:opacity-100 text-pds-red ml-0.5">×</button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Career Timeline */}
          {jobs.length > 0 && (
            <div>
              <div className="data-label mb-2">Timeline</div>
              <div className="space-y-2 relative pl-4 border-l border-pds-border">
                {jobs.map((job) => (
                  <div key={job.id} className="relative group">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-pds-surface border-2 border-pds-cyan" />
                    <div className="text-xs">
                      <span className="font-semibold">{job.role}</span> at {job.company}
                      <div className="text-pds-text-dim">
                        {job.start_date} — {job.end_date || 'Present'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={modal === 'menu'} onClose={() => setModal(null)} title="Add Career Data">
        <div className="space-y-2">
          <button onClick={() => { setModal('job'); setForm({ is_current: 0 }); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Add Job / Position</button>
          <button onClick={() => { setModal('application'); setForm({ status: 'applied', date_applied: new Date().toISOString().split('T')[0] }); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Add Job Application</button>
          <button onClick={() => { setModal('skill'); setForm({ category: 'technical', proficiency: 3 }); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Add Skill</button>
        </div>
      </Modal>

      <Modal open={modal === 'job'} onClose={() => setModal(null)} title="Add Job">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Company</label><input className="input-field" value={form.company || ''} onChange={e => setForm({ ...form, company: e.target.value })} required /></div>
          <div><label className="data-label block mb-1">Role</label><input className="input-field" value={form.role || ''} onChange={e => setForm({ ...form, role: e.target.value })} required /></div>
          <div><label className="data-label block mb-1">Salary</label><input className="input-field" type="number" value={form.salary ?? ''} onChange={e => setForm({ ...form, salary: parseFloat(e.target.value) })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="data-label block mb-1">Start Date</label><input className="input-field" type="date" value={form.start_date || ''} onChange={e => setForm({ ...form, start_date: e.target.value })} /></div>
            <div><label className="data-label block mb-1">End Date</label><input className="input-field" type="date" value={form.end_date || ''} onChange={e => setForm({ ...form, end_date: e.target.value })} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.is_current === 1} onChange={e => setForm({ ...form, is_current: e.target.checked ? 1 : 0 })} className="accent-pds-cyan" />
            Current position
          </label>
          <button type="submit" className="btn-primary w-full">Add Job</button>
        </form>
      </Modal>

      <Modal open={modal === 'application'} onClose={() => setModal(null)} title="Add Application">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Company</label><input className="input-field" value={form.company || ''} onChange={e => setForm({ ...form, company: e.target.value })} required /></div>
          <div><label className="data-label block mb-1">Role</label><input className="input-field" value={form.role || ''} onChange={e => setForm({ ...form, role: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="data-label block mb-1">Status</label>
              <select className="input-field" value={form.status || 'applied'} onChange={e => setForm({ ...form, status: e.target.value })}>
                {Object.keys(STATUS_COLORS).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div><label className="data-label block mb-1">Date Applied</label><input className="input-field" type="date" value={form.date_applied || ''} onChange={e => setForm({ ...form, date_applied: e.target.value })} /></div>
          </div>
          <div><label className="data-label block mb-1">Notes</label><textarea className="input-field" rows="2" value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} /></div>
          <button type="submit" className="btn-primary w-full">Add Application</button>
        </form>
      </Modal>

      <Modal open={modal === 'skill'} onClose={() => setModal(null)} title="Add Skill">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Skill Name</label><input className="input-field" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
          <div>
            <label className="data-label block mb-1">Proficiency (1-5)</label>
            <input className="input-field" type="range" min="1" max="5" value={form.proficiency || 3} onChange={e => setForm({ ...form, proficiency: parseInt(e.target.value) })} />
            <div className="text-center text-xs text-pds-text-dim mt-1">{form.proficiency || 3}/5</div>
          </div>
          <button type="submit" className="btn-primary w-full">Add Skill</button>
        </form>
      </Modal>
    </PanelWrapper>
  );
}
