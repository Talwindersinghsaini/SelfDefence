import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore.js';
import { Shield, ChevronRight } from 'lucide-react';

const PANELS = [
  { id: 'financial', label: 'Financial Command', desc: 'Net worth, transactions, burn rate' },
  { id: 'career', label: 'Career & Income Intel', desc: 'Jobs, applications, skills' },
  { id: 'immigration', label: 'Immigration / Legal', desc: 'Visa status, deadlines, documents' },
  { id: 'ventures', label: 'Venture Tracker', desc: 'Side projects, MRR, milestones' },
  { id: 'health', label: 'Health & Wellness', desc: 'Vitals, streaks, appointments' },
  { id: 'network', label: 'Network & Relationships', desc: 'Contacts, CRM, interactions' },
  { id: 'market', label: 'Market & World Intel', desc: 'News, watchlists, alerts' },
  { id: 'documents', label: 'Documents Vault', desc: 'Files, categories, search' },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(['financial', 'career', 'ventures', 'health', 'network', 'market']);
  const { updateProfile } = useAuthStore();
  const [saving, setSaving] = useState(false);

  const toggle = (id) => {
    setSelected((s) => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  };

  const handleFinish = async () => {
    setSaving(true);
    await updateProfile({ active_panels: selected });
    // App will re-render with the shell
    window.location.reload();
  };

  if (step === 0) {
    return (
      <div className="h-screen bg-pds-bg flex items-center justify-center">
        <div className="scanline-overlay" />
        <div className="max-w-lg px-6 text-center animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border border-pds-cyan/30 bg-pds-cyan/5 mb-6">
            <Shield className="w-10 h-10 text-pds-cyan" />
          </div>
          <h1 className="text-3xl font-heading font-bold mb-3">Welcome to PDS</h1>
          <p className="text-pds-text-dim mb-2">Personal Defense System</p>
          <p className="text-pds-text-dim text-sm mb-8 max-w-sm mx-auto">
            Your personal intelligence command center. Aggregate, analyze, and act on the critical domains of your life — all in one unified dashboard.
          </p>
          <button onClick={() => setStep(1)} className="btn-primary px-8 py-3 text-base font-semibold inline-flex items-center gap-2">
            Initialize System <ChevronRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-pds-bg flex items-center justify-center">
      <div className="scanline-overlay" />
      <div className="max-w-2xl px-6 w-full animate-fade-in">
        <h2 className="text-xl font-heading font-bold mb-1">Select Active Domains</h2>
        <p className="text-pds-text-dim text-sm mb-6">Choose which intelligence panels to activate. You can change this later.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
          {PANELS.map((p) => (
            <button
              key={p.id}
              onClick={() => toggle(p.id)}
              className={`text-left p-4 rounded-lg border transition-all ${
                selected.includes(p.id)
                  ? 'border-pds-cyan/50 bg-pds-cyan/5'
                  : 'border-pds-border bg-pds-surface hover:border-pds-border'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-3 h-3 rounded-sm border ${
                  selected.includes(p.id) ? 'bg-pds-cyan border-pds-cyan' : 'border-pds-text-dim'
                }`} />
                <span className="font-heading font-semibold text-sm">{p.label}</span>
              </div>
              <p className="text-pds-text-dim text-xs ml-5">{p.desc}</p>
            </button>
          ))}
        </div>

        <div className="flex justify-between items-center">
          <span className="text-pds-text-dim text-sm">{selected.length} domains selected</span>
          <button
            onClick={handleFinish}
            disabled={selected.length === 0 || saving}
            className="btn-primary px-8 py-3 font-semibold disabled:opacity-50"
          >
            {saving ? 'Activating...' : 'Launch Dashboard'}
          </button>
        </div>
      </div>
    </div>
  );
}
