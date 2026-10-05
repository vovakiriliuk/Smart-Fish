import { defineStore } from 'pinia';
import { api } from '../services/api';

interface User {
  id: string;
  username: string;
  email: string;
  displayName: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: localStorage.getItem('token'),
  }),
  
  actions: {
    setToken(newToken: string) {
      this.token = newToken;
      localStorage.setItem('token', newToken);
    },
    
    clearAuth() {
      this.user = null;
      this.token = null;
      localStorage.removeItem('token');
    },
    
    async login(credentials: Record<string, string>) {
      const { data } = await api.post('/auth/login', credentials);
      this.setToken(data.accessToken);
      await this.fetchMe();
    },
    
    async register(userData: Record<string, string>) {
      const { data } = await api.post('/auth/register', userData);
      this.setToken(data.accessToken);
      await this.fetchMe();
    },
    
    async fetchMe() {
      if (!this.token) return;
      try {
        const { data } = await api.get('/auth/me');
        this.user = data;
      } catch {
        this.clearAuth();
      }
    },
    
    async logout() {
      try {
        await api.post('/auth/logout');
      } finally {
        this.clearAuth();
        window.location.href = '/login';
      }
    }
  }
});