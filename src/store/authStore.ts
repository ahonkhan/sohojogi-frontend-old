import { create } from 'zustand';
import { api } from '@/lib/api';

export interface AuthUser {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  user_type?: string;
  role?: string;
  roles?: string[];
  status?: string;
  created_at?: string;
  [k: string]: unknown;
}

interface AuthState {
  user: AuthUser | null;
  loaded: boolean;
  fetchUser: () => Promise<void>;
  logout: () => Promise<void>;
  setUser: (u: AuthUser | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loaded: false,
  setUser: (user) => {
    if (typeof window !== 'undefined') {
      if (user) {
        localStorage.setItem('sohojogi_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('sohojogi_user');
      }
    }
    set({ user });
  },
  fetchUser: async () => {
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('sohojogi_user');
      const token = localStorage.getItem('sohojogi_token');
      if (savedUser && token) {
        try {
          set({ user: JSON.parse(savedUser) });
        } catch {}
      }
    }

    try {
      const res = await api.get('/auth/me');
      const fetchedUser = res.data?.data ?? res.data?.user ?? null;
      if (fetchedUser && typeof window !== 'undefined') {
        localStorage.setItem('sohojogi_user', JSON.stringify(fetchedUser));
      }
      set({ user: fetchedUser, loaded: true });
    } catch {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('sohojogi_token');
        if (!token) {
          localStorage.removeItem('sohojogi_user');
          set({ user: null, loaded: true });
          return;
        }
      }
      set({ loaded: true });
    }
  },
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch { /* ignore */ }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sohojogi_token');
      localStorage.removeItem('sohojogi_user');
    }
    set({ user: null });
  },
}));
