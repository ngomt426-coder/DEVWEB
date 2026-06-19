import { create } from 'zustand';
import axios from 'axios';

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'guest' | 'traveler' | 'provider' | 'admin';
  savedLocations: string[];
  points?: number;
  redeemedVouchers?: string[];
}

interface AuthState {
  token: string | null;
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  initialize: () => Promise<void>;
  toggleSaveLocationStore: (locationId: string) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: typeof window !== 'undefined' ? localStorage.getItem('tripla_token') : null,
  user: null,
  loading: false,
  error: null,

  initialize: async () => {
    const token = get().token;
    if (!token) return;

    set({ loading: true });
    try {
      const response = await axios.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ user: response.data.user, loading: false });
    } catch (err) {
      console.error('Session initialization failed, logging out');
      localStorage.removeItem('tripla_token');
      set({ token: null, user: null, loading: false });
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { token, user } = response.data;
      
      localStorage.setItem('tripla_token', token);
      set({ token, user, loading: false });
      return true;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Invalid credentials';
      set({ error: errMsg, loading: false });
      return false;
    }
  },

  register: async (name, email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.post('/api/auth/register', { name, email, password });
      const { token, user } = response.data;

      localStorage.setItem('tripla_token', token);
      set({ token, user, loading: false });
      return true;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Registration failed';
      set({ error: errMsg, loading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('tripla_token');
    set({ token: null, user: null });
  },

  toggleSaveLocationStore: (locationId) => {
    const user = get().user;
    if (!user) return;

    const savedLocations = [...user.savedLocations];
    const index = savedLocations.indexOf(locationId);

    if (index > -1) {
      savedLocations.splice(index, 1);
    } else {
      savedLocations.push(locationId);
    }

    set({ user: { ...user, savedLocations } });
  }
}));
