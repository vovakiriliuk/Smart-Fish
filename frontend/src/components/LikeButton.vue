<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { AxiosService } from '../services/AxiosService'
import { routes } from '../routes/routes'

const props = defineProps<{
  postId: string | number
  initialLiked: boolean
  initialCount: number
}>()

const emit = defineEmits<{
  (e: 'update', liked: boolean, count: number): void
}>()

const router = useRouter()
const liked = ref(props.initialLiked)
const count = ref(Math.max(0, props.initialCount))
const loading = ref(false)

watch(() => props.initialLiked, (newVal) => {
  liked.value = newVal
})

watch(() => props.initialCount, (newVal) => {
  count.value = Math.max(0, newVal)
})

const handleLike = async () => {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token')
  
  if (!token || token === 'null' || token === 'undefined') {
    router.push(routes.LOGIN || '/login')
    return
  }

  if (loading.value) return
  loading.value = true

  const previousLiked = liked.value
  const previousCount = count.value

  liked.value = !previousLiked
  count.value = previousLiked ? Math.max(0, previousCount - 1) : previousCount + 1
  emit('update', liked.value, count.value)

  try {
    const response = await AxiosService.post(`/posts/${props.postId}/like`)
    if (response.data && typeof response.data.likesCount === 'number') {
      count.value = Math.max(0, response.data.likesCount)
      liked.value = response.data.likedByMe ?? liked.value
      emit('update', liked.value, count.value)
    } else {
      throw new Error()
    }
  } catch (err: any) {
    liked.value = previousLiked
    count.value = previousCount
    emit('update', liked.value, count.value)

    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      sessionStorage.removeItem('token')
      router.push(routes.LOGIN || '/login')
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <button 
    @click="handleLike" 
    class="flex items-center gap-1.5 transition-colors cursor-pointer"
    :class="liked ? 'text-red-500' : 'text-gray-500 hover:text-gray-700'"
  >
    <i :class="liked ? 'fa-solid fa-heart' : 'fa-regular fa-heart'"></i>
    <span class="text-sm font-medium">{{ count }}</span>
  </button>
</template>