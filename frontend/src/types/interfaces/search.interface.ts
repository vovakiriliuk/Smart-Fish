import type { Post } from '../post'
import type { SearchFilterType } from '../types/search.type'

export interface SearchTabOption {
  key: SearchFilterType
  label: string
  icon: string
}

export interface SearchPaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
  hasMore: boolean
}

export interface SearchBucket<T> {
  data: T[]
  meta: SearchPaginationMeta
}

export interface SearchUserItem {
  _id: string
  username: string
  displayName: string
  bio?: string
  avatarUrl?: string | null
  postsCount?: number
  followersCount?: number
  followingCount?: number
  isFollowing?: boolean
}

export interface SearchTagItem {
  _id?: string
  name: string
  postsCount: number
  createdAt?: string
}

export interface GlobalSearchResponse {
  query: string
  type: SearchFilterType
  posts: SearchBucket<Post>
  users: SearchBucket<SearchUserItem>
  tags: SearchBucket<SearchTagItem>
  meta: {
    page: number
    limit: number
    totalResults: number
    totalPages: number
    hasMore: boolean
  }
}

export interface SearchQueryParams {
  q: string
  type?: SearchFilterType
  page?: number
  limit?: number
}
