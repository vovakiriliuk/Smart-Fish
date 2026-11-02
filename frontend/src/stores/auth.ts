import { defineStore } from 'pinia';
import { AuthService } from '../services/AuthService';
import type { User } from '../types/interfaces/user.interface';
import type { LoginFormData, RegisterFormData } from '../types/types/auth.type';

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
    async login(credentials: LoginFormData) {
      const response = await AuthService.login(credentials);
      this.user = response.data.user;
      this.token = response.data.accessToken || response.data.token;
    },
    async register(userData: RegisterFormData) {
      const response = await AuthService.register(userData);
      this.user = response.data.user;
      this.token = response.data.accessToken || response.data.token;
    },
    logout() {
      this.user = null;
      this.token = null;
      AuthService.logout();
    }
  }
});