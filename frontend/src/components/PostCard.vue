<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Post } from '../types/post'
import { AxiosService } from '../services/AxiosService'
import BookmarkButton from './BookmarkButton.vue'

const props = defineProps<{ post: Post }>()
const emit = defineEmits<{
  (e: 'update:post', updatedPost: Post): void
}>()

const router = useRouter()
const isLoading = ref(false)

const openPost = () => {
  const postId = props.post._id || props.post.id
  if (postId) {
    router.push(`/post/${postId}`)
  }
}

const getTagSlug = (tag: string) => encodeURIComponent(tag.replace(/^#/, '').trim().toLowerCase())

const formatTagLabel = (tag: string) => tag.replace(/^#/, '').trim()

const toggleLike = async () => {
  if (isLoading.value) return

  const previousLiked = props.post.likedByMe ?? false
  const previousCount = props.post.likesCount || 0

  const postId = String(props.post._id || props.post.id)
  const nextLiked = !previousLiked
  const nextCount = previousCount + (nextLiked ? 1 : -1)

  emit('update:post', {
    ...props.post,
    likedByMe: nextLiked,
    likesCount: nextCount
  })

  isLoading.value = true

  try {
    if (previousLiked) {
      await AxiosService.delete(`/likes/${postId}`)
    } else {
      await AxiosService.post('/likes', { postId })
    }
  } catch (err) {
    emit('update:post', {
      ...props.post,
      likedByMe: previousLiked,
      likesCount: previousCount
    })
  } finally {
    isLoading.value = false
  }
}

const updateBookmark = (newValue: boolean) => {
  emit('update:post', {
    ...props.post,
    bookmarkedByMe: newValue
  })
}
</script>

<template>
  <article
    @click="openPost"
    class="rounded-2xl border border-border bg-bg-secondary p-5 transition hover:-translate-y-0.5 hover:border-accent/60 hover:bg-bg-tertiary cursor-pointer"
  >
    <header class="mb-3 flex items-center gap-3">
      <div
        class="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-accent to-accent-2 font-bold text-bg-primary"
      >
        {{ post.authorName ? post.authorName[0].toUpperCase() : 'U' }}
      </div>
      <div>
        <p class="font-semibold leading-tight">{{ post.authorName || 'Користувач' }}</p>
      </div>
    </header>

    <h3 v-if="post.title" class="mb-2 text-lg font-bold">{{ post.title }}</h3>

    <p class="mb-3 text-[15px] leading-relaxed">{{ post.content || post.description }}</p>

    <p class="mb-3 text-sm text-accent-2">
      <span v-if="post.isLocationHidden">Місце приховане <i class="fa-solid fa-lock"></i></span>
      <span v-else-if="post.locationName">📍 {{ post.locationName }}</span>
    </p>

    <div v-if="post.tags && post.tags.length > 0" class="mb-4 flex flex-wrap gap-2">
      <router-link
        v-for="tag in post.tags"
        :key="tag"
        :to="`/tags/${getTagSlug(tag)}`"
        @click.stop
        class="rounded-full bg-accent/10 px-3 py-1 text-xs text-accent transition hover:bg-accent/20"
      >
        #{{ formatTagLabel(tag) }}
      </router-link>
    </div>

    <footer class="flex items-center gap-5 border-t border-border pt-3 text-sm text-text-secondary" @click.stop>
      <button
        type="button"
        class="flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
        :class="post.likedByMe ? 'text-red-500' : 'hover:text-red-500'"
        :disabled="isLoading"
        @click="toggleLike"
      >
        <i :class="post.likedByMe ? 'fa-solid fa-heart' : 'fa-regular fa-heart'"></i>
        <span>{{ post.likesCount || 0 }}</span>
      </button>
      <span>💬 {{ post.commentsCount || 0 }}</span>

      <div class="ml-auto">
        <BookmarkButton
          :postId="String(post._id || post.id)"
          :modelValue="post.bookmarkedByMe ?? false"
          @update:modelValue="updateBookmark"
        />
      </div>
    </footer>
  </article>
</template>