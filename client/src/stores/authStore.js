import { create } from 'zustand';
import { auth } from '../services/api.js';

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('pds_token') || null,
  loading: true,
  error: null,

  init: async () => {
    const token = localStorage.getItem('pds_token');
    if (!token) {
      set({ loading: false });
      return;
    }
    try {
      const user = await auth.me();
      set({ user, token, loading: false });
    } catch {
      localStorage.removeItem('pds_token');
      set({ user: null, token: null, loading: false });
    }
  },

  login: async (email, password) => {
    set({ error: null });
    try {
      const { user, token } = await auth.login({ email, password });
      localStorage.setItem('pds_token', token);
      set({ user, token, error: null });
    } catch (err) {
      set({ error: err.message });
      throw err;
    }
  },

  register: async (email, password, name) => {
    set({ error: null });
    try {
      const { user, token } = await auth.register({ email, password, name });
      localStorage.setItem('pds_token', token);
      set({ user, token, error: null });
    } catch (err) {
      set({ error: err.message });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem('pds_token');
    set({ user: null, token: null });
  },

  updateProfile: async (data) => {
    const user = await auth.updateProfile(data);
    set({ user });
  },
}));
