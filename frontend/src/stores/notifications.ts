import { defineStore } from 'pinia'
import { NotificationService } from '../services/NotificationService'
import type { NotificationItem } from '../types/types/notification.type'

interface NotificationState {
  notifications: NotificationItem[]
  unreadCount: number
  nextCursor: string | null
  loading: boolean
  loadingMore: boolean
  error: string | null
  pollIntervalId: ReturnType<typeof setInterval> | null
}

const parseCount = (payload: unknown): number => {
  if (typeof payload === 'number') {
    return Number.isFinite(payload) && payload >= 0 ? payload : 0
  }
  if (!payload || typeof payload !== 'object') {
    return 0
  }
  const obj = payload as Record<string, unknown>
  const direct = obj.count ?? obj.unreadCount
  if (typeof direct === 'number') {
    return direct >= 0 ? direct : 0
  }
  if (obj.data && typeof obj.data === 'object') {
    const nested = obj.data as Record<string, unknown>
    const nestedCount = nested.count ?? nested.unreadCount
    if (typeof nestedCount === 'number') {
      return nestedCount >= 0 ? nestedCount : 0
    }
  }
  return 0
}

export const useNotificationStore = defineStore('notifications', {
  state: (): NotificationState => ({
    notifications: [],
    unreadCount: 0,
    nextCursor: null,
    loading: false,
    loadingMore: false,
    error: null,
    pollIntervalId: null,
  }),

  actions: {
    async fetchUnreadCount() {
      const token = localStorage.getItem('token')
      if (!token) {
        this.unreadCount = 0
        return
      }

      try {
        const response = await NotificationService.getUnreadCount()
        this.unreadCount = parseCount(response.data)
      } catch {
        return
      }
    },

    startPolling(intervalMs = 30000) {
      this.stopPolling()
      const token = localStorage.getItem('token')
      if (!token) return

      this.fetchUnreadCount()
      this.pollIntervalId = setInterval(() => {
        const activeToken = localStorage.getItem('token')
        if (!activeToken) {
          this.stopPolling()
          this.unreadCount = 0
          return
        }
        this.fetchUnreadCount()
      }, intervalMs)
    },

    stopPolling() {
      if (this.pollIntervalId) {
        clearInterval(this.pollIntervalId)
        this.pollIntervalId = null
      }
    },

    async fetchNotifications(cursor?: string | null) {
      const isInitial = !cursor
      if (isInitial) {
        this.loading = true
        this.error = null
        this.notifications = []
        this.nextCursor = null
      } else {
        if (this.loadingMore || !this.nextCursor) return
        this.loadingMore = true
      }

      try {
        const response = await NotificationService.getNotifications(cursor)
        const resData = response.data as any
        const list: NotificationItem[] = Array.isArray(resData)
          ? resData
          : (resData?.notifications ?? resData?.data ?? [])

        const cursorValue: string | null =
          resData?.nextCursor ?? resData?.meta?.nextCursor ?? null

        if (isInitial) {
          this.notifications = list
        } else {
          this.notifications.push(...list)
        }
        this.nextCursor = cursorValue

        if (resData?.unreadCount !== undefined) {
          this.unreadCount = parseCount(resData.unreadCount)
        }
      } catch {
        if (isInitial) {
          this.error = 'Не вдалося завантажити сповіщення'
        }
      } finally {
        if (isInitial) {
          this.loading = false
        } else {
          this.loadingMore = false
        }
      }
    },

    async loadMore() {
      if (this.nextCursor) {
        await this.fetchNotifications(this.nextCursor)
      }
    },

    async markAsRead(id: string) {
      const item = this.notifications.find(
        (n) => n._id === id || n.id === id
      )
      const wasUnread = item ? (!item.isRead && !item.read) : false

      if (item) {
        item.isRead = true
        item.read = true
      }
      if (wasUnread && this.unreadCount > 0) {
        this.unreadCount -= 1
      }

      try {
        await NotificationService.markAsRead(id)
      } catch {
        return
      }
    },

    async markAllAsRead() {
      this.notifications.forEach((item) => {
        item.isRead = true
        item.read = true
      })
      this.unreadCount = 0

      try {
        await NotificationService.markAllAsRead()
      } catch {
        return
      }
    },

    reset() {
      this.stopPolling()
      this.notifications = []
      this.unreadCount = 0
      this.nextCursor = null
      this.loading = false
      this.loadingMore = false
      this.error = null
    },
  },
})
