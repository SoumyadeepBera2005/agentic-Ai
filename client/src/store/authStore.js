import { create } from 'zustand';
import api from '../services/api';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  initAuth: async () => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('agentflow_token');
    const cachedUser = localStorage.getItem('agentflow_user');

    if (!token) {
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
      return;
    }

    try {
      if (cachedUser) {
        set({ user: JSON.parse(cachedUser), token, isAuthenticated: true });
      }
      const res = await api.get('/auth/me');
      if (res.data.success) {
        set({ user: res.data.user, token, isAuthenticated: true, isLoading: false });
        localStorage.setItem('agentflow_user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      console.warn('[AuthStore] Session validation failed:', err.message);
      localStorage.removeItem('agentflow_token');
      localStorage.removeItem('agentflow_user');
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token, user } = res.data;
      localStorage.setItem('agentflow_token', token);
      localStorage.setItem('agentflow_user', JSON.stringify(user));
      set({ user, token, isAuthenticated: true, isLoading: false, error: null });
      return { success: true };
    } catch (err) {
      let message = 'Login failed';
      if (err.response?.data?.message) {
        message = err.response.data.message;
      } else if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        message = err.response.data.errors.map(e => e.msg).join('. ');
      } else if (err.code === 'ERR_NETWORK' || !err.response) {
        message = 'Cannot connect to backend server. Make sure server is running on http://localhost:5000';
      }
      set({ error: message, isLoading: false });
      return { success: false, error: message };
    }
  },

  register: async (name, email, password, role) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post('/auth/register', { name, email, password, role });
      const { token, user } = res.data;
      localStorage.setItem('agentflow_token', token);
      localStorage.setItem('agentflow_user', JSON.stringify(user));
      set({ user, token, isAuthenticated: true, isLoading: false, error: null });
      return { success: true };
    } catch (err) {
      let message = 'Registration failed';
      if (err.response?.data?.message) {
        message = err.response.data.message;
      } else if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        message = err.response.data.errors.map(e => e.msg).join('. ');
      } else if (err.code === 'ERR_NETWORK' || !err.response) {
        message = 'Cannot connect to backend server. Make sure server is running on http://localhost:5000';
      }
      set({ error: message, isLoading: false });
      return { success: false, error: message };
    }
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('agentflow_token');
      localStorage.removeItem('agentflow_user');
    }
    set({ user: null, token: null, isAuthenticated: false, isLoading: false, error: null });
  }
}));
