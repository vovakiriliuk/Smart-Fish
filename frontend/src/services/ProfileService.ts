import { AxiosService } from './AxiosService';
import type { UserProfile, UpdateProfilePayload } from '../types/types/profile.type';

export const ProfileService = {
  getByUsername(username: string) {
    return AxiosService.get<UserProfile>(`/users/${username}`);
  },

  getStats(username: string) {
    return AxiosService.get(`/users/${username}/stats`);
  },

  getPosts(username: string, cursor?: string) {
    return AxiosService.get(`/users/${username}/posts`, { params: { limit: 20, cursor } });
  },

  updateProfile(data: UpdateProfilePayload) {
    return AxiosService.patch<UserProfile>('/users/me', data);
  },

  uploadMedia(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return AxiosService.post<{ url: string }[]>('/upload/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};
