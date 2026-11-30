import { AxiosService } from './AxiosService'
import type { CreatePostPayload, Post, UpdatePostPayload } from '../types/post'
import type { SearchBucket } from '../types/interfaces/search.interface'

export interface FeedQueryParams {
  sort?: 'popular' | 'latest'
  species?: string
  method?: string
  limit?: number
  cursor?: string
}

export interface FeedResponse {
  data: Post[]
  meta: {
    limit: number
    nextCursor: string | null
  }
}

export const PostService = {
  createPost(data: CreatePostPayload) {
    return AxiosService.post<Post>('/posts', data)
  },

  getPostById(id: string) {
    return AxiosService.get<Post>(`/posts/${id}`)
  },

  updatePost(id: string, data: UpdatePostPayload) {
    return AxiosService.patch<Post>(`/posts/${id}`, data)
  },

  deletePost(id: string) {
    return AxiosService.delete<{ success: boolean }>(`/posts/${id}`)
  },

  async uploadImage(file: File) {
    const formData = new FormData()
    formData.append('file', file)
    const response = await AxiosService.post<{ url: string }[]>('/upload/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return { ...response, data: response.data[0] }
  },

  addBookmark(postId: string) {
    return AxiosService.post<{ success: boolean }>(`/posts/${postId}/bookmark`)
  },

  removeBookmark(postId: string) {
    return AxiosService.delete<{ success: boolean }>(`/posts/${postId}/bookmark`)
  },

  getBookmarks(limit = 10, cursor?: string) {
    return AxiosService.get<{ data: Post[]; meta: { limit: number; nextCursor: string | null } }>(
      '/bookmarks/me',
      {
        params: { limit, cursor },
      }
    )
  },

  getPopularFeed(params?: FeedQueryParams) {
    return AxiosService.get<FeedResponse>('/posts/feed/popular', { params })
  },

  getFollowingFeed(params?: FeedQueryParams) {
    return AxiosService.get<FeedResponse>('/posts/feed/following', { params })
  },

  searchPosts(q: string, page = 1, limit = 20) {
    return AxiosService.get<SearchBucket<Post>>('/posts/search', {
      params: { q, page, limit },
    })
  },
}
