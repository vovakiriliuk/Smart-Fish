<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { NSpin } from 'naive-ui'
import type { Post } from '../../types/post'
import { ProfileService } from '../../services/ProfileService'

const props = defineProps<{ username: string }>()
const posts = ref<Post[]>([])
const loading = ref(false)
const nextCursor = ref<string | null>(null)
const error = ref('')

const loadPosts = async (cursor?: string) => {
  loading.value = true
  error.value = ''
  try {
    const response = await ProfileService.getPosts(props.username, cursor)
    const payload = response.data as any
    const items = (payload.data || payload.posts || payload || []).map((post: Post) => ({
      ...post,
      id: post.id || post._id,
    }))
    posts.value = cursor ? [...posts.value, ...items] : items
    nextCursor.value = payload.meta?.nextCursor || null
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Не вдалося завантажити публікації.'
  } finally {
    loading.value = false
  }
}

onMounted(() => loadPosts())
watch(
  () => props.username,
  () => {
    posts.value = []
    nextCursor.value = null
    loadPosts()
  }
)
</script>

<template>
  <div class="space-y-6">
    <h2 class="text-xl font-bold text-text-primary">Публікації</h2>
    <div v-if="loading && posts.length === 0" class="flex justify-center py-8"><n-spin /></div>
    <p v-else-if="error" class="text-center text-red-400">{{ error }}</p>
    <p
      v-else-if="posts.length === 0"
      class="rounded-2xl border border-border bg-bg-secondary p-8 text-center text-text-secondary"
    >
      Публікації відсутні
    </p>
    <div v-else class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <router-link
        v-for="post in posts"
        :key="post._id || post.id"
        :to="`/post/${post._id || post.id}`"
        class="rounded-2xl border border-border bg-bg-secondary p-4 transition hover:border-accent/60"
      >
        <div class="mb-3 h-40 overflow-hidden rounded-xl bg-bg-tertiary">
          <img
            v-if="post.images?.length"
            :src="post.images[0]"
            alt="Зображення улову"
            class="h-full w-full object-cover"
          />
          <div v-else class="flex h-full items-center justify-center text-text-muted">
            <i class="fa-solid fa-image text-3xl"></i>
          </div>
        </div>
        <h3 class="line-clamp-2 font-semibold text-text-primary">
          {{ post.catchDetails?.species || post.title || 'Улов' }}
        </h3>
        <p class="mt-2 line-clamp-2 text-xs text-text-secondary">
          {{ post.text || post.description }}
        </p>
      </router-link>
    </div>
    <button
      v-if="nextCursor"
      type="button"
      class="mx-auto block rounded-full bg-bg-tertiary px-6 py-2"
      :disabled="loading"
      @click="loadPosts(nextCursor || undefined)"
    >
      {{ loading ? 'Завантаження...' : 'Показати ще' }}
    </button>
  </div>
</template>
