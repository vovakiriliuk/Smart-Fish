<script setup lang="ts">
import { watch, ref, computed, provide } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NButton, NSpin } from 'naive-ui'
import { usePost } from '../composables/usePost'
import { useComments } from '../composables/useComments'
import ImageCarousel from '../components/ImageCarousel.vue'
import LikeButton from '../components/LikeButton.vue'
import BookmarkButton from '../components/BookmarkButton.vue'
import CommentForm from '../components/comments/CommentForm.vue'
import CommentTree from '../components/comments/CommentTree.vue'
import { COMMENTS_CONTEXT_KEY } from '../types/comment'
import { useAuthStore } from '../stores/auth'
import { getTagSlug, formatTagLabel } from '../utils/tag'

const route = useRoute()
const router = useRouter()

const { post, loading, error, fetchPost, deletePost, isAuthor } = usePost()
const isDeleting = ref(false)
const authStore = useAuthStore()
const isAdmin = computed(() => authStore.user?.role === 'admin')

const currentPostId = computed(() => String(route.params.id || ''))

const {
  comments,
  loading: commentsLoading,
  error: commentsError,
  submitting: commentSubmitting,
  fetchComments,
  addComment,
  updateComment,
  deleteComment,
  toggleLike: toggleCommentLike,
  canEdit,
  canDelete,
} = useComments(currentPostId, {
  onCommentsCountChange: (delta: number) => {
    if (post.value) {
      const currentCount = Number((post.value as any).commentsCount || 0)
      const nextCount = Math.max(0, currentCount + delta)
      ;(post.value as any).commentsCount = nextCount
    }
  },
})

provide(COMMENTS_CONTEXT_KEY, {
  addComment,
  updateComment,
  deleteComment,
  toggleLike: toggleCommentLike,
  canEdit,
  canDelete,
})

watch(
  () => route.params.id,
  (newId) => {
    if (newId) {
      const idStr = String(newId)
      fetchPost(idStr)
      fetchComments(idStr)
    }
  },
  { immediate: true }
)

const authorUsername = computed(() => {
  if (!post.value) return 'user'
  const p = post.value as any
  if (typeof p.author === 'object' && p.author) return p.author.username || 'user'
  return p.authorName || 'user'
})

const authorDisplayName = computed(() => {
  if (!post.value) return 'Користувач'
  const p = post.value as any
  if (typeof p.author === 'object' && p.author) {
    return p.author.displayName || p.author.username || 'Користувач'
  }
  return p.authorName || 'Користувач'
})

const authorAvatar = computed(() => {
  if (!post.value) return '/default-avatar.png'
  const p = post.value as any
  if (typeof p.author === 'object' && p.author?.avatarUrl) return p.author.avatarUrl
  return p.authorAvatar || '/default-avatar.png'
})

const catchDetails = computed(() => (post.value as any)?.catchDetails || post.value || {})
const postText = computed(() => {
  const text = String(
    (post.value as any)?.text ||
      (post.value as any)?.content ||
      (post.value as any)?.description ||
      ''
  )
  return text
})

const handleDelete = async () => {
  if (post.value && confirm('Ви дійсно хочете видалити цей улов?')) {
    isDeleting.value = true
    const targetId = String((post.value as any)._id || post.value.id)
    const success = await deletePost(targetId)
    if (success) {
      router.push('/')
    }
    isDeleting.value = false
  }
}

const handleLikeUpdate = (liked: boolean, count: number) => {
  if (post.value) {
    const p = post.value as any
    p.likedByMe = liked
    p.isLikedByMe = liked
    p.likesCount = count
  }
}

const handleBookmarkUpdate = (bookmarked: boolean) => {
  if (post.value) {
    const p = post.value as any
    p.bookmarkedByMe = bookmarked
    p.isBookmarkedByMe = bookmarked
  }
}

const handleRootCommentSubmit = async (text: string) => {
  await addComment(text, null)
}
</script>

<template>
  <div class="min-h-screen bg-bg-primary text-text-primary py-8">
    <div class="content-container">
      <div v-if="loading" class="text-center py-16 flex flex-col items-center gap-4">
        <n-spin size="large" />
        <p class="text-gray-400">Завантаження улову...</p>
      </div>

      <div v-else-if="error || !post" class="text-center py-16 flex flex-col items-center gap-4">
        <h2 class="text-2xl font-semibold inline-flex items-center gap-2">
          Улов не знайдено <i class="fa-solid fa-fish-fins text-accent"></i>
        </h2>
        <p class="text-gray-400">{{ error || 'Цей пост не існує або був видалений.' }}</p>
        <n-button type="primary" @click="router.push('/')">На головну стрічку</n-button>
      </div>

      <div v-else class="bg-bg-secondary border border-border rounded-xl p-6 shadow-lg">
        <div class="mb-4">
          <button
            @click="router.push('/')"
            class="text-gray-400 hover:text-white transition cursor-pointer"
          >
            ← Назад до стрічки
          </button>
        </div>

        <div class="flex justify-between items-center mb-6">
          <router-link :to="`/profile/${authorUsername}`" class="flex items-center gap-3 group">
            <img
              :src="authorAvatar"
              class="w-12 h-12 rounded-full object-cover border border-border group-hover:border-blue-500 transition"
            />
            <div>
              <div class="font-bold text-lg group-hover:text-blue-400 transition">
                {{ authorDisplayName }}
              </div>
              <div class="text-sm text-gray-400">@{{ authorUsername }}</div>
            </div>
          </router-link>

          <div v-if="isAuthor(post) || isAdmin" class="flex gap-2">
            <n-button
              type="primary"
              ghost
              @click="router.push(`/post/${String((post as any)._id || post.id)}/edit`)"
            >
              Редагувати
            </n-button>
            <n-button type="error" ghost :loading="isDeleting" @click="handleDelete">
              Видалити
            </n-button>
          </div>
        </div>

        <div
          v-if="post.images && post.images.length > 0"
          class="mb-6 rounded-lg overflow-hidden border border-border bg-black/50"
        >
          <ImageCarousel :images="post.images" />
        </div>

        <h1 class="text-2xl font-bold mb-2">
          {{ catchDetails.species || 'Улов' }}
          <span v-if="catchDetails.weight" class="text-text-secondary text-lg font-normal"
            >({{ catchDetails.weight }} кг)</span
          >
        </h1>

        <p v-if="postText" class="mb-6 whitespace-pre-wrap text-text-secondary leading-relaxed">
          {{ postText }}
        </p>

        <div class="flex flex-wrap gap-2 mb-6">
          <span
            v-if="catchDetails.length"
            class="inline-flex items-center gap-1.5 bg-bg-primary border border-border px-3 py-1.5 rounded-md text-sm font-medium text-text-secondary"
          >
            <i class="fa-solid fa-ruler-horizontal"></i>
            <span>{{ catchDetails.length }} см</span>
          </span>
          <span
            v-if="catchDetails.method"
            class="inline-flex items-center gap-1.5 bg-bg-primary border border-border px-3 py-1.5 rounded-md text-sm font-medium text-text-secondary"
          >
            <i class="fa-solid fa-water"></i>
            <span>{{ catchDetails.method }}</span>
          </span>
          <span
            v-if="catchDetails.bait"
            class="inline-flex items-center gap-1.5 bg-bg-primary border border-border px-3 py-1.5 rounded-md text-sm font-medium text-text-secondary"
          >
            <i class="fa-solid fa-worm"></i>
            <span>{{ catchDetails.bait }}</span>
          </span>

          <span
            v-if="(post as any).isLocationHidden"
            class="inline-flex items-center gap-1.5 bg-bg-primary border border-yellow-700/50 text-yellow-500 px-3 py-1.5 rounded-md text-sm font-medium"
          >
            <i class="fa-solid fa-lock"></i>
            <span>Місце приховане</span>
          </span>
          <span
            v-else-if="(post as any).location?.name || (post as any).locationName"
            class="inline-flex items-center gap-1.5 bg-bg-primary border border-green-700/50 text-green-500 px-3 py-1.5 rounded-md text-sm font-medium"
          >
            <i class="fa-solid fa-location-dot"></i>
            <span>{{ (post as any).location?.name || (post as any).locationName }}</span>
          </span>
        </div>

        <div v-if="post.tags && post.tags.length > 0" class="flex flex-wrap gap-2 mb-6">
          <router-link
            v-for="tag in post.tags"
            :key="tag"
            :to="`/tags/${getTagSlug(tag)}`"
            class="text-blue-400 hover:text-blue-300 hover:underline cursor-pointer transition"
          >
            #{{ formatTagLabel(tag) }}
          </router-link>
        </div>

        <div class="flex items-center gap-4 border-t border-border pt-6 mt-2">
          <div
            class="bg-bg-primary border border-border rounded-lg px-4 py-2 shadow-sm flex items-center gap-4"
          >
            <LikeButton
              :postId="String((post as any)._id || post.id)"
              :initialLiked="(post as any).isLikedByMe ?? (post as any).likedByMe ?? false"
              :initialCount="(post as any).likesCount || 0"
              @update="handleLikeUpdate"
            />
            <div class="h-6 w-px bg-border"></div>
            <BookmarkButton
              :postId="String((post as any)._id || post.id)"
              :modelValue="(post as any).bookmarkedByMe ?? (post as any).isBookmarkedByMe ?? false"
              @update:modelValue="handleBookmarkUpdate"
            />
          </div>
        </div>

        <div class="mt-10 border-t border-border pt-8">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-xl font-bold flex items-center gap-2.5">
              <span>Коментарі</span>
              <span
                class="text-xs font-semibold text-accent bg-accent/10 px-2.5 py-0.5 rounded-full border border-accent/20"
              >
                {{ (post as any)?.commentsCount ?? comments.length }}
              </span>
            </h3>
          </div>

          <div class="mb-8">
            <CommentForm
              placeholder="Напишіть коментар до цього улову..."
              submitButtonText="Опублікувати"
              :loading="commentSubmitting"
              @submit="handleRootCommentSubmit"
            />
          </div>

          <div v-if="commentsLoading" class="text-center py-10 flex flex-col items-center gap-3">
            <n-spin size="medium" />
            <p class="text-sm text-text-muted">Завантаження коментарів...</p>
          </div>

          <div
            v-else-if="commentsError"
            class="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-center"
          >
            <p class="text-sm text-red-400 mb-2">{{ commentsError }}</p>
            <n-button size="small" tertiary type="error" @click="fetchComments()">
              Спробувати знову
            </n-button>
          </div>

          <div
            v-else-if="comments.length === 0"
            class="bg-bg-tertiary/40 border border-dashed border-border rounded-xl p-8 text-center text-text-muted"
          >
            <div class="text-2xl mb-2 text-accent/80"><i class="fa-regular fa-comments"></i></div>
            <p class="text-sm font-medium text-text-secondary">Ще немає коментарів</p>
            <p class="text-xs text-text-muted mt-1">
              Будьте першим, хто залишить коментар до цього улову!
            </p>
          </div>

          <div v-else>
            <CommentTree :comments="comments" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
