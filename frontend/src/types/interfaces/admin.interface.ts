import type { AdminUserRoleFilter, AdminUserStatusFilter } from '../types/admin.type'

export interface AdminRecentStats {
  users: number
  posts: number
  comments: number
  likes: number
}

export interface AdminStatsResponse {
  totalUsers: number
  users: number
  activeUsers: number
  bannedUsers: number
  totalPosts: number
  posts: number
  totalComments: number
  comments: number
  totalLikes: number
  recent7d: AdminRecentStats
}

export interface AdminUserItem {
  _id: string
  username: string
  displayName: string
  email: string
  role: AdminUserRoleFilter
  isActive: boolean
  avatarUrl?: string | null
  postsCount?: number
  followersCount?: number
  createdAt?: string
}

export interface AdminUsersResponse {
  items: AdminUserItem[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface AdminUsersQueryParams {
  search?: string
  status?: AdminUserStatusFilter
  role?: AdminUserRoleFilter
  page?: number
  limit?: number
}

export interface AdminStatCardConfig {
  key: 'users' | 'activeUsers' | 'bannedUsers' | 'posts' | 'comments' | 'totalLikes'
  label: string
  icon: string
  accentClass?: string
}

export interface AdminRecentCardConfig {
  key: keyof AdminRecentStats
  label: string
  icon: string
}
