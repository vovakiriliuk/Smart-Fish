import { AxiosService } from './AxiosService';
import type { UserProfile, UpdateProfilePayload } from '../types/types/profile.type';

export const ProfileService = {
  getByUsername(username: string) {
    return AxiosService.get<UserProfile>(`/profile/${username}`);
  },

  updateProfile(data: UpdateProfilePayload) {
    return AxiosService.patch<UserProfile>('/profile/me', data);
  },

  uploadMedia(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return AxiosService.post<{ url: string }>('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};