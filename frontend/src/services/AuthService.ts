import { AxiosService } from './AxiosService';
import type { LoginFormData, RegisterFormData } from '../types/types/auth.type';

export const AuthService = {
  login(data: LoginFormData) {
    return AxiosService.post('/auth/login', data);
  },
  register(data: RegisterFormData) {
    return AxiosService.post('/auth/register', data);
  }
};