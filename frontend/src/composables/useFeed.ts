import { ref } from 'vue'
import { AxiosService } from '../services/AxiosService'
import type { Post } from '../types/post'

export function useFeed() {
  const posts = ref<Post[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const nextCursor = ref<string | null>(null)

  const fetchFeed = async (cursor?: string | null) => {
    loading.value = true
    error.value = null
    
    try {
      const params = cursor ? { cursor } : {}
      const response = await AxiosService.get('/posts/feed/popular', { params })
      
      if (cursor) {
        posts.value = [...posts.value, ...response.data.posts]
      } else {
        posts.value = response.data.posts
      }
      
      nextCursor.value = response.data.nextCursor || null
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Помилка завантаження стрічки'
    } finally {
      loading.value = false
    }
  }

  return {
    posts,
    loading,
    error,
    nextCursor,
    fetchFeed
  }
}