<script setup lang="ts">
import { ref } from 'vue'
import { PostService } from '../services/PostService'
import { useRouter } from 'vue-router'
import { routes } from '../routes/routes'

const props = defineProps<{
  postId: string | number
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const isLoading = ref(false)
const router = useRouter()

const toggleBookmark = async () => {
  const previousState = props.modelValue
  emit('update:modelValue', !previousState)

  isLoading.value = true
  try {
    if (!previousState) {
      await PostService.addBookmark(String(props.postId))
    } else {
      await PostService.removeBookmark(String(props.postId))
    }
  } catch (error: any) {
    emit('update:modelValue', previousState)
    if (error?.response?.status === 401 || error?.response?.status === 403) {
      router.push({
        path: routes.LOGIN,
        query: { redirect: router.currentRoute.value.fullPath },
      })
    } else {
      console.error(error)
    }
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <button
    @click.prevent="toggleBookmark"
    :disabled="isLoading"
    class="flex items-center justify-center p-2 transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
    :class="{ 'opacity-50 cursor-not-allowed': isLoading }"
    title="Зберегти в закладки"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      :fill="modelValue ? 'currentColor' : 'none'"
      viewBox="0 0 24 24"
      stroke-width="1.5"
      stroke="currentColor"
      class="w-6 h-6"
      :class="modelValue ? 'text-blue-500' : 'text-gray-500'"
    >
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z"
      />
    </svg>
  </button>
</template>
