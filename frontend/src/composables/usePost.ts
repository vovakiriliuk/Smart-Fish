import { ref } from 'vue'
import type { Post } from '../types/post'
import { useAuthStore } from '../stores/auth'

export function usePost() {
  const post = ref<Post | null>(null)
  const loading = ref<boolean>(false)
  const error = ref<string | null>(null)
  
  const authStore = useAuthStore()

  const fetchPost = (id: string | number) => {
    loading.value = true
    error.value = null
    try {
      const savedPosts = localStorage.getItem('fish_posts')
      if (!savedPosts) {
        error.value = 'Сховище постів порожнє.'
        return
      }

      const posts: Post[] = JSON.parse(savedPosts)
      const found = posts.find(p => String(p.id) === String(id))

      if (found) {
        post.value = found
      } else {
        error.value = 'Пост не знайдено або він був видалений.'
      }
    } catch (err) {
      console.error('Помилка читання localStorage:', err)
      error.value = 'Помилка завантаження даних із локального сховища.'
    } finally {
      loading.value = false
    }
  }

  const deletePost = (id: string | number): boolean => {
    try {
      const savedPosts = localStorage.getItem('fish_posts')
      if (savedPosts) {
        let posts: Post[] = JSON.parse(savedPosts)
        posts = posts.filter(p => String(p.id) !== String(id))
        localStorage.setItem('fish_posts', JSON.stringify(posts))
        return true
      }
      return false
    } catch (err) {
      console.error('Помилка при видаленні поста:', err)
      return false
    }
  }

  const isAuthor = (postAuthorId?: string | number): boolean => {
    if (!postAuthorId || !authStore.user) return false
    return String(postAuthorId) === String(authStore.user.id)
  }

  return {
    post,
    loading,
    error,
    fetchPost,
    deletePost,
    isAuthor
  }
}