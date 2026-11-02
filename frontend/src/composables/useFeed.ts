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

      const responseData = response.data
      
      // Витягуємо пости з поля responseData.data
      const rawPosts = responseData.data || responseData.posts || (Array.isArray(responseData) ? responseData : [])

      // Прив'язуємо mongo _id до id для коректної роботи лайків
      const formattedPosts = rawPosts.slice().map((post: any) => ({
        ...post,
        id: post.id || post._id
      }))

      if (cursor) {
        posts.value = [...posts.value, ...formattedPosts]
      } else {
        posts.value = formattedPosts
      }

      
      nextCursor.value = responseData.meta?.nextCursor || responseData.nextCursor || null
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