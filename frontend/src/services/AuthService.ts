import { AxiosService } from './AxiosService';
import type { LoginFormData, RegisterFormData } from '../types/types/auth.type';

export const AuthService = {
  async login(data: LoginFormData) {
    const response = await AxiosService.post('/auth/login', data);
    const token = response.data.token || response.data.accessToken || response.data.access_token;
    if (token) {
      localStorage.setItem('token', token);
    }
    return response;
  },
  
  async register(data: RegisterFormData) {
    const response = await AxiosService.post('/auth/register', data);
    const token = response.data.token || response.data.accessToken || response.data.access_token;
    if (token) {
      localStorage.setItem('token', token);
    }
    return response;
  },

  async logout() {
    try {
      return await AxiosService.post('/auth/logout');
    } finally {
      localStorage.removeItem('token');
    }
  },

  async getMe() {
    return await AxiosService.get('/auth/me');
  },

  async refresh() {
    return await AxiosService.post('/auth/refresh');
  }
};