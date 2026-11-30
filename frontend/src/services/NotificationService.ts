import { AxiosService } from './AxiosService'
import type {
  NotificationListResponse,
  UnreadCountResponse,
} from '../types/interfaces/notification.interface'

export const NotificationService = {
  getNotifications(cursor?: string | null, limit?: number) {
    return AxiosService.get<NotificationListResponse>('/notifications', {
      params: {
        ...(cursor ? { cursor } : {}),
        ...(limit ? { limit } : {}),
      },
    })
  },

  getUnreadCount() {
    return AxiosService.get<UnreadCountResponse | number>('/notifications/unread-count')
  },

  async markAsRead(id: string) {
    try {
      return await AxiosService.patch<{ success?: boolean }>(`/notifications/${id}/read`)
    } catch {
      return await AxiosService.post<{ success?: boolean }>(`/notifications/${id}/read`)
    }
  },

  async markAllAsRead() {
    try {
      return await AxiosService.patch<{ success?: boolean }>('/notifications/read-all')
    } catch {
      try {
        return await AxiosService.post<{ success?: boolean }>('/notifications/read-all')
      } catch {
        return await AxiosService.put<{ success?: boolean }>('/notifications/read-all')
      }
    }
  },
}
