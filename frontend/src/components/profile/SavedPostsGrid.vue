<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { NButton, NSpin } from 'naive-ui'
import { routes } from '../../routes/routes'
import { PostService } from '../../services/PostService'
import type { Post } from '../../types/post'
import PostCard from '../PostCard.vue'

const posts = ref<Post[]>([])
const loading = ref(true)
const loadingMore = ref(false)
const error = ref('')
const nextCursor = ref<string | null>(null)

const fetchSavedPosts = async (cursor?: string) => {
  const isFirstLoad = !cursor
  if (isFirstLoad) {
    loading.value = true
  } else {
    loadingMore.value = true
  }
  error.value = ''

  try {
    const response = await PostService.getBookmarks(10, cursor)
    const items = response.data.data ?? []
    posts.value = isFirstLoad ? items : [...posts.value, ...items]
    nextCursor.value = response.data.meta?.nextCursor ?? null
  } catch {
    error.value = 'Не вдалося завантажити збережені пости.'
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

const handlePostUpdate = (updatedPost: Post, index: number) => {
  if (updatedPost.bookmarkedByMe === false) {
    posts.value.splice(index, 1)
  } else {
    posts.value[index] = updatedPost
  }
}

onMounted(() => {
  void fetchSavedPosts()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-xl font-bold text-text-primary">Збережені пости</h2>
      <router-link
        :to="routes.SAVED_POSTS"
        class="text-xs font-medium text-accent transition hover:underline"
      >
        Відкрити на окремій сторінці →
      </router-link>
    </div>

    <div v-if="loading" class="flex justify-center py-10">
      <n-spin size="medium" />
    </div>

    <div
      v-else-if="error"
      class="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center space-y-3"
    >
      <p class="text-sm text-red-400">{{ error }}</p>
      <n-button type="primary" ghost size="small" @click="fetchSavedPosts()">
        Спробувати знову
      </n-button>
    </div>

    <div
      v-else-if="posts.length === 0"
      class="rounded-2xl border border-dashed border-border bg-bg-secondary/40 p-12 text-center"
    >
      <div
        class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-2xl text-accent"
      >
        <i class="fa-regular fa-bookmark"></i>
      </div>
      <h3 class="text-lg font-semibold text-text-primary">Немає збережених постів</h3>
      <p class="mt-1 text-sm text-text-secondary">
        Додавайте цікаві улови у закладки, щоб швидко повертатися до них тут.
      </p>
      <router-link
        :to="routes.HOME"
        class="mt-5 inline-flex items-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-2"
      >
        Перейти до стрічки
      </router-link>
    </div>

    <template v-else>
      <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <PostCard
          v-for="(post, index) in posts"
          :key="post._id || post.id"
          :post="post"
          @update:post="(updatedPost) => handlePostUpdate(updatedPost, index)"
        />
      </div>

      <div v-if="nextCursor" class="flex justify-center pt-2">
        <n-button
          secondary
          round
          :loading="loadingMore"
          @click="fetchSavedPosts(nextCursor || undefined)"
        >
          Показати ще
        </n-button>
      </div>
    </template>
  </div>
</template>
