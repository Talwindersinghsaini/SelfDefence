import React, { useEffect, useState } from 'react';
import { Heart, Flame, Calendar } from 'lucide-react';
import { useHealthStore } from '../../stores/dashboardStore.js';
import { PanelWrapper, EmptyState } from '../shared/PanelWrapper.jsx';
import Modal from '../shared/Modal.jsx';

const MOOD_LABELS = ['', 'Awful', 'Bad', 'Okay', 'Good', 'Great'];
const MOOD_COLORS = ['', 'bg-pds-red', 'bg-pds-red/60', 'bg-pds-amber', 'bg-pds-green/60', 'bg-pds-green'];

export default function HealthPanel() {
  const { logs, appointments, streaks, loading, fetch, addLog, addAppointment, addStreak, updateStreak } = useHealthStore();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => { fetch(); }, [fetch]);

  const todayLog = logs.find(l => l.date === new Date().toISOString().split('T')[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (modal === 'log') await addLog({ ...form, date: form.date || new Date().toISOString().split('T')[0] });
    if (modal === 'appointment') await addAppointment(form);
    if (modal === 'streak') await addStreak(form);
    setModal(null);
    setForm({});
  };

  return (
    <PanelWrapper title="Health & Wellness" icon={Heart} loading={loading} onAdd={() => setModal('menu')}>
      {logs.length === 0 && streaks.length === 0 ? (
        <EmptyState icon={Heart} message="No health data" actionLabel="Log Today" onAction={() => { setModal('log'); setForm({ date: new Date().toISOString().split('T')[0], mood: 3, energy: 3 }); }} />
      ) : (
        <div className="space-y-4">
          {/* Today's Stats */}
          {todayLog && (
            <div className="grid grid-cols-4 gap-2">
              {todayLog.mood && (
                <div className="text-center p-2 rounded bg-pds-bg">
                  <div className={`w-6 h-6 rounded-full mx-auto mb-1 ${MOOD_COLORS[todayLog.mood]}`} />
                  <div className="data-label">{MOOD_LABELS[todayLog.mood]}</div>
                </div>
              )}
              {todayLog.sleep_hours && (
                <div className="text-center p-2 rounded bg-pds-bg">
                  <div className="font-mono text-lg font-bold text-pds-cyan">{todayLog.sleep_hours}h</div>
                  <div className="data-label">Sleep</div>
                </div>
              )}
              {todayLog.exercise_minutes != null && (
                <div className="text-center p-2 rounded bg-pds-bg">
                  <div className="font-mono text-lg font-bold text-pds-green">{todayLog.exercise_minutes}m</div>
                  <div className="data-label">Exercise</div>
                </div>
              )}
              {todayLog.weight && (
                <div className="text-center p-2 rounded bg-pds-bg">
                  <div className="font-mono text-lg font-bold text-pds-text">{todayLog.weight}</div>
                  <div className="data-label">Weight</div>
                </div>
              )}
            </div>
          )}

          {/* Mood Heatmap (last 14 days) */}
          {logs.length > 1 && (
            <div>
              <div className="data-label mb-2">Mood (Last 14 Days)</div>
              <div className="flex gap-1 flex-wrap">
                {logs.slice(0, 14).reverse().map((log) => (
                  <div
                    key={log.id}
                    className={`w-6 h-6 rounded-sm ${log.mood ? MOOD_COLORS[log.mood] : 'bg-pds-border'}`}
                    title={`${log.date}: ${MOOD_LABELS[log.mood] || 'No data'}`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Streaks */}
          {streaks.length > 0 && (
            <div>
              <div className="data-label mb-2">Streaks</div>
              <div className="space-y-2">
                {streaks.map(s => (
                  <div key={s.id} className="flex items-center justify-between p-2 rounded bg-pds-bg">
                    <div className="flex items-center gap-2">
                      <Flame size={14} className={s.current_streak > 0 ? 'text-pds-amber' : 'text-pds-text-dim'} />
                      <span className="text-xs">{s.name}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-mono">
                        <span className="text-pds-amber font-bold">{s.current_streak}</span>
                        <span className="text-pds-text-dim"> / best: {s.best_streak}</span>
                      </span>
                      <button
                        onClick={() => {
                          const newStreak = s.current_streak + 1;
                          updateStreak(s.id, {
                            current_streak: newStreak,
                            best_streak: Math.max(newStreak, s.best_streak),
                            last_logged: new Date().toISOString().split('T')[0],
                          });
                        }}
                        className="px-2 py-0.5 text-[10px] bg-pds-green/10 text-pds-green border border-pds-green/30 rounded"
                      >
                        +1
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Appointments */}
          {appointments.length > 0 && (
            <div>
              <div className="data-label mb-2">Upcoming Appointments</div>
              <div className="space-y-1">
                {appointments.slice(0, 5).map(apt => (
                  <div key={apt.id} className="flex items-center gap-2 py-1 text-xs">
                    <Calendar size={12} className="text-pds-text-dim" />
                    <span>{apt.title}</span>
                    <span className="ml-auto text-pds-text-dim font-mono">{apt.date?.split('T')[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={modal === 'menu'} onClose={() => setModal(null)} title="Add Health Data">
        <div className="space-y-2">
          <button onClick={() => { setModal('log'); setForm({ date: new Date().toISOString().split('T')[0], mood: 3, energy: 3 }); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Log Daily Entry</button>
          <button onClick={() => { setModal('appointment'); setForm({}); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Add Appointment</button>
          <button onClick={() => { setModal('streak'); setForm({ current_streak: 0, best_streak: 0 }); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">Add Streak Tracker</button>
        </div>
      </Modal>

      <Modal open={modal === 'log'} onClose={() => setModal(null)} title="Daily Health Log">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Date</label><input className="input-field" type="date" value={form.date || ''} onChange={e => setForm({ ...form, date: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="data-label block mb-1">Weight</label><input className="input-field" type="number" step="0.1" placeholder="lbs/kg" value={form.weight ?? ''} onChange={e => setForm({ ...form, weight: parseFloat(e.target.value) || null })} /></div>
            <div><label className="data-label block mb-1">Sleep (hours)</label><input className="input-field" type="number" step="0.5" value={form.sleep_hours ?? ''} onChange={e => setForm({ ...form, sleep_hours: parseFloat(e.target.value) || null })} /></div>
          </div>
          <div><label className="data-label block mb-1">Exercise (minutes)</label><input className="input-field" type="number" value={form.exercise_minutes ?? ''} onChange={e => setForm({ ...form, exercise_minutes: parseInt(e.target.value) || null })} /></div>
          <div>
            <label className="data-label block mb-1">Mood (1-5): {MOOD_LABELS[form.mood || 3]}</label>
            <input className="input-field" type="range" min="1" max="5" value={form.mood || 3} onChange={e => setForm({ ...form, mood: parseInt(e.target.value) })} />
          </div>
          <div>
            <label className="data-label block mb-1">Energy (1-5): {form.energy || 3}/5</label>
            <input className="input-field" type="range" min="1" max="5" value={form.energy || 3} onChange={e => setForm({ ...form, energy: parseInt(e.target.value) })} />
          </div>
          <button type="submit" className="btn-primary w-full">Log Entry</button>
        </form>
      </Modal>

      <Modal open={modal === 'appointment'} onClose={() => setModal(null)} title="Add Appointment">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Title</label><input className="input-field" value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} required /></div>
          <div><label className="data-label block mb-1">Provider</label><input className="input-field" value={form.provider || ''} onChange={e => setForm({ ...form, provider: e.target.value })} /></div>
          <div><label className="data-label block mb-1">Date & Time</label><input className="input-field" type="datetime-local" value={form.date || ''} onChange={e => setForm({ ...form, date: e.target.value })} required /></div>
          <button type="submit" className="btn-primary w-full">Add Appointment</button>
        </form>
      </Modal>

      <Modal open={modal === 'streak'} onClose={() => setModal(null)} title="Add Streak Tracker">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="data-label block mb-1">Streak Name</label><input className="input-field" placeholder="e.g. Exercise, Meditation, No Sugar" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
          <button type="submit" className="btn-primary w-full">Add Streak</button>
        </form>
      </Modal>
    </PanelWrapper>
  );
}
