import { AxiosService } from './AxiosService'
import type { NotificationResponse } from '../types/types/notification.type'

export const NotificationService = {
  list(cursor?: string) {
    return AxiosService.get<NotificationResponse>('/notifications', { params: { cursor, limit: 20 } })
  },
  markRead(id: string) {
    return AxiosService.patch(`/notifications/${id}/read`)
  },
  markAllRead() {
    return AxiosService.patch('/notifications/read-all')
  },
}
