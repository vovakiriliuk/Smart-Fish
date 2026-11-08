<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { PostService } from '../services/PostService.ts'
import type { Post } from '../types/post.ts'
import PostCard from '../components/PostCard.vue'

const posts = ref<Post[]>([])
const isLoading = ref(true)
const isLoadingMore = ref(false)
const error = ref('')
const nextCursor = ref<string | null>(null)

const fetchBookmarks = async (cursor?: string) => {
  try {
    const isFirstLoad = !cursor
    if (isFirstLoad) {
      isLoading.value = true
    } else {
      isLoadingMore.value = true
    }
    
    error.value = ''
    
    const response = await PostService.getBookmarks(10, cursor)
    
    if (isFirstLoad) {
      posts.value = response.data.data
    } else {
      posts.value = [...posts.value, ...response.data.data]
    }
    
    nextCursor.value = response.data.meta.nextCursor
  } catch (err) {
    error.value = 'Не вдалося завантажити збережені пости'
  } finally {
    isLoading.value = false
    isLoadingMore.value = false
  }
}

const updatePost = (updatedPost: Post, index: number) => {
  if (updatedPost.bookmarkedByMe === false) {
    posts.value.splice(index, 1)
  } else {
    posts.value[index] = updatedPost
  }
}

onMounted(() => {
  fetchBookmarks()
})
</script>

<template>
  <div class="max-w-2xl mx-auto py-8 px-4">
    <h1 class="text-2xl font-bold mb-6">Збережене</h1>

    <div v-if="isLoading" class="flex justify-center py-10">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-accent"></div>
    </div>

    <div v-else-if="error" class="text-center py-10 text-red-500">
      <p>{{ error }}</p>
      <button @click="fetchBookmarks()" class="mt-4 px-4 py-2 bg-accent text-white rounded-lg">
        Спробувати знову
      </button>
    </div>

    <div v-else-if="posts.length === 0" class="text-center py-16 bg-bg-secondary rounded-2xl border border-border">
      <div class="text-4xl mb-4">🔖</div>
      <h2 class="text-xl font-semibold mb-2">Немає збережених постів</h2>
      <p class="text-text-secondary mb-6">Ви ще не додали жодного поста в закладки.</p>
      <router-link to="/" class="px-6 py-2.5 bg-accent text-white rounded-lg hover:bg-accent-2 transition">
        Перейти до стрічки
      </router-link>
    </div>

    <div v-else class="flex flex-col gap-5">
      <PostCard 
        v-for="(post, index) in posts" 
        :key="post.id" 
        :post="post" 
        @update:post="(updatedPost) => updatePost(updatedPost, index)"
      />

      <div v-if="nextCursor" class="flex justify-center mt-4">
        <button 
          @click="fetchBookmarks(nextCursor)" 
          :disabled="isLoadingMore"
          class="px-6 py-2 bg-bg-tertiary border border-border rounded-full hover:bg-border transition disabled:opacity-50"
        >
          <span v-if="isLoadingMore">Завантаження...</span>
          <span v-else>Показати ще</span>
        </button>
      </div>
    </div>
  </div>
</template>