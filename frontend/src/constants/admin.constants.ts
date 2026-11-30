import type {
  AdminRecentCardConfig,
  AdminStatCardConfig,
} from '../types/interfaces/admin.interface'

export const ADMIN_USERS_PAGE_LIMIT = 20
export const ADMIN_SEARCH_DEBOUNCE_MS = 350

export const ADMIN_USER_STATUS_OPTIONS = [
  { label: 'Активні', value: 'active' },
  { label: 'Заблоковані', value: 'banned' },
]

export const ADMIN_USER_ROLE_OPTIONS = [
  { label: 'Користувач', value: 'user' },
  { label: 'Адміністратор', value: 'admin' },
]

export const ADMIN_STAT_CARDS: readonly AdminStatCardConfig[] = [
  { key: 'users', label: 'Всього користувачів', icon: 'fa-solid fa-users' },
  {
    key: 'activeUsers',
    label: 'Активних користувачів',
    icon: 'fa-solid fa-circle-check',
    accentClass: 'text-green-400',
  },
  {
    key: 'bannedUsers',
    label: 'Заблокованих',
    icon: 'fa-solid fa-user-slash',
    accentClass: 'text-red-400',
  },
  { key: 'posts', label: 'Публікацій', icon: 'fa-solid fa-fish-fins' },
  { key: 'comments', label: 'Коментарів', icon: 'fa-solid fa-comments' },
  {
    key: 'totalLikes',
    label: 'Вподобань',
    icon: 'fa-solid fa-heart',
    accentClass: 'text-accent-2',
  },
]

export const ADMIN_RECENT_CARDS: readonly AdminRecentCardConfig[] = [
  { key: 'users', label: 'Нових користувачів', icon: 'fa-solid fa-user-plus' },
  { key: 'posts', label: 'Нових публікацій', icon: 'fa-solid fa-fish' },
  { key: 'comments', label: 'Нових коментарів', icon: 'fa-solid fa-comment-dots' },
  { key: 'likes', label: 'Нових вподобань', icon: 'fa-solid fa-heart' },
]
