import { ref } from 'vue'
import type { Post } from '../types/post'
import { useAuthStore } from '../stores/auth'
import { PostService } from '../services/PostService'

export function usePost() {
  const post = ref<Post | null>(null)
  const loading = ref<boolean>(false)
  const error = ref<string | null>(null)

  const authStore = useAuthStore()

  const fetchPost = async (id: string | number) => {
    loading.value = true
    error.value = null
    try {
      const response = await PostService.getPostById(String(id))
      post.value = response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Улов не знайдено.'
      post.value = null
    } finally {
      loading.value = false
    }
  }

  const deletePost = async (id: string | number): Promise<boolean> => {
    loading.value = true
    try {
      await PostService.deletePost(String(id))
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Помилка при видаленні.'
      return false
    } finally {
      loading.value = false
    }
  }

  const isAuthor = (target?: any): boolean => {
    if (!target) return false
    const user = authStore.user as any
    let currentUserId = String(user?._id || user?.id || user?.userId || '')

    if (!currentUserId) {
      try {
        const token = localStorage.getItem('token')
        const payload = token?.split('.')[1]
        if (payload) currentUserId = String(JSON.parse(atob(payload)).sub || '')
      } catch {}
    }

    const currentUsername = String(user?.username || user?.name || '')
      .toLowerCase()
      .trim()

    let postAuthor = target
    if (typeof target === 'object' && target !== null) {
      if (target.author !== undefined) postAuthor = target.author
      else if (target.authorId !== undefined) postAuthor = target.authorId
      else if (target.userId !== undefined) postAuthor = target.userId
    }

    let postAuthorId = ''
    let postAuthorUsername = ''

    if (typeof postAuthor === 'object' && postAuthor !== null) {
      postAuthorId = String(postAuthor._id || postAuthor.id || postAuthor.userId || '')
      postAuthorUsername = String(postAuthor.username || postAuthor.name || '')
        .toLowerCase()
        .trim()
    } else {
      postAuthorId = String(postAuthor || '')
    }

    const idMatch = Boolean(currentUserId && postAuthorId && currentUserId === postAuthorId)
    const usernameMatch = Boolean(
      currentUsername && postAuthorUsername && currentUsername === postAuthorUsername
    )

    return idMatch || usernameMatch
  }

  return {
    post,
    loading,
    error,
    fetchPost,
    deletePost,
    isAuthor,
  }
}
