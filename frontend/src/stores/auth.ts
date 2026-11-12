import { defineStore } from 'pinia';
import { AuthService } from '../services/AuthService';
import type { User } from '../types/interfaces/user.interface';
import type { LoginFormData, RegisterFormData } from '../types/types/auth.type';

interface AuthState {
  user: User | null;
  token: string | null;
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => {
    let savedUser: User | null = null;
    try {
      const item = localStorage.getItem('user');
      if (item) savedUser = JSON.parse(item);
    } catch (e) {
      savedUser = null;
    }

    return {
      user: savedUser,
      token: localStorage.getItem('token'),
    };
  },
  actions: {
    async login(credentials: LoginFormData) {
      const response = await AuthService.login(credentials);
      this.user = response.data.user;
      this.token = response.data.accessToken || response.data.token;

      if (this.token) localStorage.setItem('token', this.token);
      if (this.user) localStorage.setItem('user', JSON.stringify(this.user));
    },
    async register(userData: RegisterFormData) {
      const response = await AuthService.register(userData);
      this.user = response.data.user;
      this.token = response.data.accessToken || response.data.token;

      if (this.token) localStorage.setItem('token', this.token);
      if (this.user) localStorage.setItem('user', JSON.stringify(this.user));
    },
    logout() {
      this.user = null;
      this.token = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      AuthService.logout();
    }
  }
});