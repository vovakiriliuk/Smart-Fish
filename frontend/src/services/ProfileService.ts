import { AxiosService } from './AxiosService';
import type { UserProfile, UpdateProfilePayload } from '../types/types/profile.type';

export const ProfileService = {
  async getByUsername(username: string) {
    return {
      data: {
        id: '1',
        username: username,
        displayName: 'Олександр Рибалка',
        bio: 'Затятий спінінгіст. Люблю ранкові виходи на річку та тестування нових приманок.',
        avatarUrl: '',
        coverUrl: '',
        experienceLevel: 'Professional',
        favoriteFishingType: 'Спінінг',
        stats: {
          postsCount: 12,
          followersCount: 340,
          followingCount: 180,
          totalLikes: 1450,
        },
        isOwner: true,
      } as UserProfile
    };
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