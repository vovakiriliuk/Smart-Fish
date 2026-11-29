<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Post } from '../types/post'
import { AxiosService } from '../services/AxiosService'
import BookmarkButton from './BookmarkButton.vue'
import ImageCarousel from './ImageCarousel.vue'
import { getTagSlug, formatTagLabel } from '../utils/tag.ts'

const props = defineProps<{ post: Post }>()
const emit = defineEmits<{
  (e: 'update:post', updatedPost: Post): void
}>()

const router = useRouter()
const isLoading = ref(false)
const author = computed(() =>
  typeof props.post.author === 'object' && props.post.author ? props.post.author : null
)
const authorUsername = computed(() => author.value?.username || 'user')
const authorDisplayName = computed(
  () => author.value?.displayName || props.post.authorName || 'Користувач'
)
const authorAvatar = computed(() => author.value?.avatarUrl || null)
const postText = computed(
  () => props.post.text || props.post.content || props.post.description || ''
)
const isLiked = computed(() => props.post.likedByMe ?? props.post.isLikedByMe ?? false)
const catchDetails = computed(() => props.post.catchDetails || {})
const hasCatchDetails = computed(() => Object.values(catchDetails.value).some(Boolean))
const formattedDate = computed(() => {
  if (!props.post.createdAt) return ''
  return new Intl.DateTimeFormat('uk-UA', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(props.post.createdAt)
  )
})

const openPost = () => {
  const postId = props.post._id || props.post.id
  if (postId) {
    router.push(`/post/${postId}`)
  }
}

const toggleLike = async () => {
  if (isLoading.value) return

  const previousLiked = isLiked.value
  const previousCount = props.post.likesCount || 0

  const postId = String(props.post._id || props.post.id)
  const nextLiked = !previousLiked
  const nextCount = previousCount + (nextLiked ? 1 : -1)

  emit('update:post', {
    ...props.post,
    likedByMe: nextLiked,
    isLikedByMe: nextLiked,
    likesCount: nextCount,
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
      isLikedByMe: previousLiked,
      likesCount: previousCount,
    })
  } finally {
    isLoading.value = false
  }
}

const updateBookmark = (newValue: boolean) => {
  emit('update:post', {
    ...props.post,
    bookmarkedByMe: newValue,
  })
}
</script>

<template>
  <article
    @click="openPost"
    class="rounded-2xl border border-border bg-bg-secondary p-5 transition hover:-translate-y-0.5 hover:border-accent/60 hover:bg-bg-tertiary cursor-pointer"
  >
    <header class="mb-4 flex items-center gap-3">
      <router-link
        :to="`/profile/${encodeURIComponent(authorUsername)}`"
        @click.stop
        class="shrink-0"
      >
        <img
          v-if="authorAvatar"
          :src="authorAvatar"
          :alt="authorDisplayName"
          class="h-10 w-10 rounded-full object-cover ring-1 ring-border"
        />
        <span
          v-else
          class="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-accent to-accent-2 font-bold text-bg-primary"
          >{{ authorDisplayName[0]?.toUpperCase() || 'U' }}</span
        >
      </router-link>
      <div class="min-w-0">
        <router-link
          :to="`/profile/${encodeURIComponent(authorUsername)}`"
          @click.stop
          class="block truncate font-semibold leading-tight hover:text-accent"
          >{{ authorDisplayName }}</router-link
        >
        <div class="flex flex-wrap items-center gap-2 text-xs text-text-muted">
          <router-link
            :to="`/profile/${encodeURIComponent(authorUsername)}`"
            @click.stop
            class="hover:text-accent"
            >@{{ authorUsername }}</router-link
          >
          <span v-if="formattedDate">· {{ formattedDate }}</span>
        </div>
      </div>
    </header>

    <p v-if="postText" class="mb-4 whitespace-pre-wrap text-[15px] leading-relaxed">
      {{ postText }}
    </p>

    <div v-if="post.images?.length" class="mb-4 overflow-hidden rounded-xl" @click.stop>
      <ImageCarousel :images="post.images" />
    </div>

    <div v-if="hasCatchDetails" class="mb-4 flex flex-wrap gap-2">
      <span v-if="catchDetails.species" class="post-detail-badge"
        ><i class="fa-solid fa-fish" /> {{ catchDetails.species }}</span
      >
      <span v-if="catchDetails.weight" class="post-detail-badge"
        ><i class="fa-solid fa-weight-hanging" /> {{ catchDetails.weight }} кг</span
      >
      <span v-if="catchDetails.length" class="post-detail-badge"
        ><i class="fa-solid fa-ruler-horizontal" /> {{ catchDetails.length }} см</span
      >
      <span v-if="catchDetails.method" class="post-detail-badge"
        ><i class="fa-solid fa-water" /> {{ catchDetails.method }}</span
      >
      <span v-if="catchDetails.bait" class="post-detail-badge"
        ><i class="fa-solid fa-worm" /> {{ catchDetails.bait }}</span
      >
    </div>

    <p class="mb-3 text-sm text-accent-2">
      <span v-if="post.isLocationHidden" class="inline-flex items-center gap-1.5"
        >Місце приховане <i class="fa-solid fa-lock"></i
      ></span>
      <span v-else-if="post.locationName" class="inline-flex items-center gap-1.5"
        ><i class="fa-solid fa-location-dot"></i> {{ post.locationName }}</span
      >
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

    <footer
      class="flex items-center gap-5 border-t border-border pt-3 text-sm text-text-secondary"
      @click.stop
    >
      <button
        type="button"
        class="flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
        :class="isLiked ? 'text-red-500' : 'hover:text-red-500'"
        :disabled="isLoading"
        @click="toggleLike"
      >
        <i :class="isLiked ? 'fa-solid fa-heart' : 'fa-regular fa-heart'"></i>
        <span>{{ post.likesCount || 0 }}</span>
      </button>
      <span class="inline-flex items-center gap-1.5"
        ><i class="fa-regular fa-comment"></i> {{ post.commentsCount || 0 }}</span
      >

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

<style scoped>
.post-detail-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  border: 1px solid color-mix(in srgb, var(--color-accent) 20%, transparent);
  border-radius: 9999px;
  background: color-mix(in srgb, var(--color-accent) 10%, transparent);
  padding: 0.25rem 0.625rem;
  font-size: 0.75rem;
  line-height: 1rem;
  color: var(--color-accent);
}
</style>
