import React from 'react';
import { Plus } from 'lucide-react';

export function PanelWrapper({ title, status = 'green', icon: Icon, children, onAdd, addLabel, loading }) {
  return (
    <div className="panel-card h-full flex flex-col">
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <div className={`status-dot status-dot-${status}`} />
          {Icon && <Icon size={14} className="text-pds-text-dim" />}
          <span className="panel-title">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          {loading && (
            <div className="w-3 h-3 border border-pds-cyan/50 border-t-pds-cyan rounded-full animate-spin" />
          )}
          {onAdd && (
            <button onClick={onAdd} className="flex items-center gap-1 text-xs text-pds-cyan hover:text-pds-cyan/80 transition-colors">
              <Plus size={14} />
              {addLabel || 'Add'}
            </button>
          )}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {children}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, message, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center h-full py-8 text-center">
      {Icon && <Icon size={32} className="text-pds-text-dim/50 mb-3" />}
      <p className="text-pds-text-dim text-sm mb-4">{message}</p>
      {onAction && (
        <button onClick={onAction} className="btn-primary text-xs">
          <Plus size={14} className="inline mr-1" />
          {actionLabel || 'Add Data'}
        </button>
      )}
    </div>
  );
}
