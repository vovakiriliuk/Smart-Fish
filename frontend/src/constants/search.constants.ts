import type { SearchFilterType } from '../types/types/search.type'
import type { SearchTabOption } from '../types/interfaces/search.interface'

export const MIN_SEARCH_QUERY_LENGTH = 2
export const SEARCH_DEBOUNCE_MS = 350
export const SEARCH_PAGE_LIMIT = 12

export const SEARCH_FILTER_TYPES: readonly SearchFilterType[] = ['all', 'posts', 'users', 'tags']

export const SEARCH_TABS: readonly SearchTabOption[] = [
  { key: 'all', label: 'Усі', icon: 'fa-solid fa-layer-group' },
  { key: 'posts', label: 'Публікації', icon: 'fa-solid fa-fish' },
  { key: 'users', label: 'Користувачі', icon: 'fa-solid fa-users' },
  { key: 'tags', label: 'Теги', icon: 'fa-solid fa-hashtag' },
]
