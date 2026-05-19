import { create } from 'zustand';

export enum UserRole {
  STUDENT = 'STUDENT',
  TUTOR = 'TUTOR',
  ADMIN = 'ADMIN',
  MODERATOR = 'MODERATOR',
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  avatar?: string;
  bio?: string;
  phone?: string;
  tutorProfile?: any;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  setSession: (accessToken: string, user: User) => void;
  clearSession: () => void;
  setError: (error: string | null) => void;
  setLoading: (isLoading: boolean) => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  setSession: (accessToken, user) => {
    localStorage.setItem('dersoo_token', accessToken);
    localStorage.setItem('dersoo_user', JSON.stringify(user));
    set({ accessToken, user, isAuthenticated: true, error: null, isLoading: false });
  },

  clearSession: () => {
    localStorage.removeItem('dersoo_token');
    localStorage.removeItem('dersoo_user');
    set({ accessToken: null, user: null, isAuthenticated: false, error: null, isLoading: false });
  },

  setError: (error) => set({ error }),
  
  setLoading: (isLoading) => set({ isLoading }),

  initialize: () => {
    try {
      const token = localStorage.getItem('dersoo_token');
      const userStr = localStorage.getItem('dersoo_user');
      
      if (token && userStr) {
        const user = JSON.parse(userStr);
        set({ accessToken: token, user, isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (e) {
      console.error('Failed to initialize auth store from localStorage:', e);
      set({ isLoading: false });
    }
  },
}));
