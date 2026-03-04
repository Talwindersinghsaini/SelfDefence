import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore.js';
import { useDashboardStore } from '../../stores/dashboardStore.js';
import { Shield, Search, BrainCircuit, Settings, LogOut, Bell } from 'lucide-react';

export default function TopBar() {
  const { user, logout } = useAuthStore();
  const { toggleAI, openSettings, summary } = useDashboardStore();
  const [time, setTime] = useState(new Date());
  const [search, setSearch] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const alertCount = summary?.alerts?.length || 0;
  const threatLevel = alertCount > 3 ? 'HIGH' : alertCount > 0 ? 'ELEVATED' : 'NOMINAL';
  const threatColor = alertCount > 3 ? 'text-pds-red' : alertCount > 0 ? 'text-pds-amber' : 'text-pds-green';

  return (
    <div className="h-14 bg-pds-surface border-b border-pds-border flex items-center px-4 gap-4 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 mr-4">
        <Shield className="w-5 h-5 text-pds-cyan" />
        <span className="font-heading font-bold text-sm tracking-wider text-pds-cyan">PDS</span>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-md relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pds-text-dim" />
        <input
          type="text"
          placeholder="Search across all domains..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-pds-bg border border-pds-border rounded pl-9 pr-3 py-1.5 text-sm text-pds-text placeholder-pds-text-dim focus:outline-none focus:border-pds-cyan/50"
        />
      </div>

      <div className="flex-1" />

      {/* System Status */}
      <div className="flex items-center gap-3 text-xs">
        <div className="flex items-center gap-2 px-3 py-1 rounded border border-pds-border bg-pds-bg">
          <div className={`status-dot ${alertCount > 3 ? 'status-dot-red' : alertCount > 0 ? 'status-dot-amber' : 'status-dot-green'}`} />
          <span className={`font-mono font-semibold ${threatColor}`}>{threatLevel}</span>
        </div>

        <div className="font-mono text-pds-text-dim">
          {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          {' '}
          <span className="text-pds-text">{time.toLocaleTimeString('en-US', { hour12: false })}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 ml-2">
        <button
          onClick={toggleAI}
          className="p-2 rounded hover:bg-pds-surface-light text-pds-text-dim hover:text-pds-cyan transition-colors"
          title="AI Assistant"
        >
          <BrainCircuit size={18} />
        </button>
        <button className="p-2 rounded hover:bg-pds-surface-light text-pds-text-dim hover:text-pds-amber transition-colors relative" title="Alerts">
          <Bell size={18} />
          {alertCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-pds-red rounded-full text-[10px] font-bold flex items-center justify-center text-white">
              {alertCount}
            </span>
          )}
        </button>
        <button
          onClick={openSettings}
          className="p-2 rounded hover:bg-pds-surface-light text-pds-text-dim hover:text-pds-text transition-colors"
          title="Settings"
        >
          <Settings size={18} />
        </button>
        <div className="w-px h-6 bg-pds-border mx-1" />
        <div className="flex items-center gap-2 px-2">
          <span className="text-xs text-pds-text-dim">{user?.name || user?.email}</span>
          <button onClick={logout} className="p-1.5 rounded hover:bg-pds-surface-light text-pds-text-dim hover:text-pds-red transition-colors" title="Logout">
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
