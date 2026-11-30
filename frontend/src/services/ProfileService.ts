import { AxiosService } from './AxiosService'
import type { UserProfile, UpdateProfilePayload } from '../types/interfaces/profile.interface'
import type { SearchBucket, SearchUserItem } from '../types/interfaces/search.interface'

export const ProfileService = {
  getByUsername(username: string) {
    return AxiosService.get<UserProfile>(`/users/${encodeURIComponent(username)}`)
  },

  getStats(username: string) {
    return AxiosService.get(`/users/${encodeURIComponent(username)}/stats`)
  },

  getPosts(username: string, cursor?: string) {
    return AxiosService.get(`/users/${encodeURIComponent(username)}/posts`, {
      params: { limit: 20, ...(cursor ? { cursor } : {}) },
    })
  },

  updateProfile(data: UpdateProfilePayload) {
    return AxiosService.patch<UserProfile>('/users/me', data)
  },

  uploadAvatar(file: File) {
    const formData = new FormData()
    formData.append('file', file)
    return AxiosService.patch<{ avatarUrl: string }>('/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  uploadCover(file: File) {
    const formData = new FormData()
    formData.append('file', file)
    return AxiosService.patch<{ coverUrl: string }>('/users/me/cover', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  follow(username: string) {
    return AxiosService.post(`/users/${encodeURIComponent(username)}/follow`)
  },

  unfollow(username: string) {
    return AxiosService.delete(`/users/${encodeURIComponent(username)}/follow`)
  },

  getFollowers(username: string, cursor?: string) {
    return AxiosService.get(`/users/${encodeURIComponent(username)}/followers`, {
      params: { limit: 20, ...(cursor ? { cursor } : {}) },
    })
  },

  getFollowing(username: string, cursor?: string) {
    return AxiosService.get(`/users/${encodeURIComponent(username)}/following`, {
      params: { limit: 20, ...(cursor ? { cursor } : {}) },
    })
  },

  searchUsers(q: string, page = 1, limit = 20) {
    return AxiosService.get<SearchBucket<SearchUserItem>>('/users/search', {
      params: { q, page, limit },
    })
  },
}
