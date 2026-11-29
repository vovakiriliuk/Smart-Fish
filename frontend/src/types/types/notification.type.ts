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
