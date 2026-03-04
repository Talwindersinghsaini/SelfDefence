import { create } from 'zustand';
import * as api from '../services/api.js';

export const useDashboardStore = create((set, get) => ({
  summary: null,
  loading: false,
  aiOpen: false,
  settingsOpen: false,

  toggleAI: () => set((s) => ({ aiOpen: !s.aiOpen })),
  openSettings: () => set({ settingsOpen: true }),
  closeSettings: () => set({ settingsOpen: false }),

  fetchSummary: async () => {
    set({ loading: true });
    try {
      const summary = await api.summary.all();
      set({ summary, loading: false });
    } catch {
      set({ loading: false });
    }
  },
}));

// Individual panel stores
export const useFinancialStore = create((set) => ({
  accounts: [],
  transactions: [],
  summary: null,
  loading: false,
  fetch: async () => {
    set({ loading: true });
    try {
      const [accounts, transactions, summary] = await Promise.all([
        api.financial.accounts.list(),
        api.financial.transactions.list(),
        api.financial.summary(),
      ]);
      set({ accounts, transactions, summary, loading: false });
    } catch { set({ loading: false }); }
  },
  addAccount: async (data) => {
    const account = await api.financial.accounts.create(data);
    set((s) => ({ accounts: [account, ...s.accounts] }));
  },
  addTransaction: async (data) => {
    const tx = await api.financial.transactions.create(data);
    set((s) => ({ transactions: [tx, ...s.transactions] }));
  },
  removeAccount: async (id) => {
    await api.financial.accounts.remove(id);
    set((s) => ({ accounts: s.accounts.filter(a => a.id !== id) }));
  },
  removeTransaction: async (id) => {
    await api.financial.transactions.remove(id);
    set((s) => ({ transactions: s.transactions.filter(t => t.id !== id) }));
  },
}));

export const useCareerStore = create((set) => ({
  jobs: [],
  applications: [],
  skills: [],
  loading: false,
  fetch: async () => {
    set({ loading: true });
    try {
      const [jobs, applications, skills] = await Promise.all([
        api.career.jobs.list(),
        api.career.applications.list(),
        api.career.skills.list(),
      ]);
      set({ jobs, applications, skills, loading: false });
    } catch { set({ loading: false }); }
  },
  addJob: async (data) => { const j = await api.career.jobs.create(data); set(s => ({ jobs: [j, ...s.jobs] })); },
  addApplication: async (data) => { const a = await api.career.applications.create(data); set(s => ({ applications: [a, ...s.applications] })); },
  addSkill: async (data) => { const sk = await api.career.skills.create(data); set(s => ({ skills: [sk, ...s.skills] })); },
  updateApplication: async (id, data) => {
    const updated = await api.career.applications.update(id, data);
    set(s => ({ applications: s.applications.map(a => a.id === id ? updated : a) }));
  },
  removeJob: async (id) => { await api.career.jobs.remove(id); set(s => ({ jobs: s.jobs.filter(j => j.id !== id) })); },
  removeApplication: async (id) => { await api.career.applications.remove(id); set(s => ({ applications: s.applications.filter(a => a.id !== id) })); },
  removeSkill: async (id) => { await api.career.skills.remove(id); set(s => ({ skills: s.skills.filter(sk => sk.id !== id) })); },
}));

export const useImmigrationStore = create((set) => ({
  status: null,
  milestones: [],
  documents: [],
  loading: false,
  fetch: async () => {
    set({ loading: true });
    try {
      const [statusList, milestones, documents] = await Promise.all([
        api.immigration.status.list(),
        api.immigration.milestones.list(),
        api.immigration.documents.list(),
      ]);
      set({ status: statusList[0] || null, milestones, documents, loading: false });
    } catch { set({ loading: false }); }
  },
  saveStatus: async (data) => {
    const current = useImmigrationStore.getState().status;
    let status;
    if (current) {
      status = await api.immigration.status.update(current.id, data);
    } else {
      status = await api.immigration.status.create(data);
    }
    set({ status });
  },
  addMilestone: async (data) => { const m = await api.immigration.milestones.create(data); set(s => ({ milestones: [m, ...s.milestones] })); },
  updateMilestone: async (id, data) => { const m = await api.immigration.milestones.update(id, data); set(s => ({ milestones: s.milestones.map(x => x.id === id ? m : x) })); },
  addDocument: async (data) => { const d = await api.immigration.documents.create(data); set(s => ({ documents: [d, ...s.documents] })); },
  updateDocument: async (id, data) => { const d = await api.immigration.documents.update(id, data); set(s => ({ documents: s.documents.map(x => x.id === id ? d : x) })); },
}));

export const useVenturesStore = create((set) => ({
  projects: [],
  loading: false,
  fetch: async () => {
    set({ loading: true });
    try {
      const projects = await api.ventures.projects.list();
      set({ projects, loading: false });
    } catch { set({ loading: false }); }
  },
  addProject: async (data) => { const p = await api.ventures.projects.create(data); set(s => ({ projects: [p, ...s.projects] })); },
  updateProject: async (id, data) => { const p = await api.ventures.projects.update(id, data); set(s => ({ projects: s.projects.map(x => x.id === id ? p : x) })); },
  removeProject: async (id) => { await api.ventures.projects.remove(id); set(s => ({ projects: s.projects.filter(p => p.id !== id) })); },
}));

export const useHealthStore = create((set) => ({
  logs: [],
  appointments: [],
  streaks: [],
  loading: false,
  fetch: async () => {
    set({ loading: true });
    try {
      const [logs, appointments, streaks] = await Promise.all([
        api.health.logs.list(),
        api.health.appointments.list(),
        api.health.streaks.list(),
      ]);
      set({ logs, appointments, streaks, loading: false });
    } catch { set({ loading: false }); }
  },
  addLog: async (data) => { const l = await api.health.logs.create(data); set(s => ({ logs: [l, ...s.logs] })); },
  addAppointment: async (data) => { const a = await api.health.appointments.create(data); set(s => ({ appointments: [a, ...s.appointments] })); },
  addStreak: async (data) => { const st = await api.health.streaks.create(data); set(s => ({ streaks: [st, ...s.streaks] })); },
  updateStreak: async (id, data) => { const st = await api.health.streaks.update(id, data); set(s => ({ streaks: s.streaks.map(x => x.id === id ? st : x) })); },
}));

export const useNetworkStore = create((set) => ({
  contacts: [],
  interactions: [],
  loading: false,
  fetch: async () => {
    set({ loading: true });
    try {
      const [contacts, interactions] = await Promise.all([
        api.network.contacts.list(),
        api.network.interactions.list(),
      ]);
      set({ contacts, interactions, loading: false });
    } catch { set({ loading: false }); }
  },
  addContact: async (data) => { const c = await api.network.contacts.create(data); set(s => ({ contacts: [c, ...s.contacts] })); },
  updateContact: async (id, data) => { const c = await api.network.contacts.update(id, data); set(s => ({ contacts: s.contacts.map(x => x.id === id ? c : x) })); },
  removeContact: async (id) => { await api.network.contacts.remove(id); set(s => ({ contacts: s.contacts.filter(c => c.id !== id) })); },
  addInteraction: async (data) => { const i = await api.network.interactions.create(data); set(s => ({ interactions: [i, ...s.interactions] })); },
}));

export const useMarketStore = create((set) => ({
  watchlist: [],
  feeds: [],
  notes: [],
  loading: false,
  fetch: async () => {
    set({ loading: true });
    try {
      const [watchlist, feeds, notes] = await Promise.all([
        api.market.watchlist.list(),
        api.market.feeds.list(),
        api.market.notes.list(),
      ]);
      set({ watchlist, feeds, notes, loading: false });
    } catch { set({ loading: false }); }
  },
  addToWatchlist: async (data) => { const w = await api.market.watchlist.create(data); set(s => ({ watchlist: [w, ...s.watchlist] })); },
  removeFromWatchlist: async (id) => { await api.market.watchlist.remove(id); set(s => ({ watchlist: s.watchlist.filter(w => w.id !== id) })); },
  addFeed: async (data) => { const f = await api.market.feeds.create(data); set(s => ({ feeds: [f, ...s.feeds] })); },
  removeFeed: async (id) => { await api.market.feeds.remove(id); set(s => ({ feeds: s.feeds.filter(f => f.id !== id) })); },
  addNote: async (data) => { const n = await api.market.notes.create(data); set(s => ({ notes: [n, ...s.notes] })); },
  removeNote: async (id) => { await api.market.notes.remove(id); set(s => ({ notes: s.notes.filter(n => n.id !== id) })); },
}));
