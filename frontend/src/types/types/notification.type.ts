export interface NotificationSender {
  _id?: string
  id?: string
  username?: string
  displayName?: string
  avatar?: string
  avatarUrl?: string
}

export type NotificationEventType = 'like' | 'comment' | 'follow' | 'bookmark' | 'mention' | string

export interface NotificationItem {
  _id: string
  id?: string
  type: NotificationEventType
  message?: string
  sender?: NotificationSender | null
  actor?: NotificationSender | null
  user?: NotificationSender | null
  postId?: string
  post?: {
    _id?: string
    id?: string
    title?: string
  }
  userId?: string
  targetType?: string
  targetId?: string
  isRead: boolean
  read?: boolean
  createdAt: string
  updatedAt?: string
}

export interface NotificationPaginationMeta {
  limit?: number
  nextCursor?: string | null
  totalCount?: number
}

export interface NotificationListResponse {
  data?: NotificationItem[]
  notifications?: NotificationItem[]
  nextCursor?: string | null
  meta?: NotificationPaginationMeta
  unreadCount?: number
}

export interface UnreadCountResponse {
  count?: number
  unreadCount?: number
  data?: {
    count?: number
    unreadCount?: number
  }
}

export interface NotificationUser {
  username?: string
  displayName?: string
  avatarUrl?: string | null
}

export interface AppNotification {
  _id: string
  type: 'like' | 'comment' | 'follow' | 'mention'
  message: string
  isRead: boolean
  createdAt: string
  sender?: NotificationUser
  post?: { _id?: string; text?: string; images?: string[] }
  comment?: { _id?: string; text?: string }
}

export interface NotificationResponse {
  data: AppNotification[]
  meta: { nextCursor: string | null }
}
