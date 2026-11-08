<script setup lang="ts">
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePost } from '../composables/usePost'
import ImageCarousel from '../components/ImageCarousel.vue'
import LikeButton from '../components/LikeButton.vue'
import BookmarkButton from '../components/BookmarkButton.vue'

const route = useRoute()
const router = useRouter()

const { post, loading, error, fetchPost, deletePost, isAuthor } = usePost()

watch(
  () => route.params.id,
  (newId) => {
    if (newId) {
      fetchPost(newId as string)
    }
  },
  { immediate: true }
)

const handleDelete = () => {
  if (post.value && confirm('Ви дійсно хочете видалити цей улов?')) {
    const success = deletePost(post.value.id)
    if (success) {
      router.push('/')
    }
  }
}

const handleLikeUpdate = (liked: boolean, count: number) => {
  if (post.value) {
    post.value.likedByMe = liked
    post.value.likesCount = count
  }
}

const handleBookmarkUpdate = (bookmarked: boolean) => {
  if (post.value) {
    post.value.bookmarkedByMe = bookmarked
  }
}
</script>

<template>
  <div class="max-w-[800px] mx-auto p-6">
    <div v-if="loading" class="text-center py-16 px-5 flex flex-col items-center gap-4">
      <n-spin size="large" />
      <p class="text-gray-500">Завантаження улову...</p>
    </div>

    <div v-else-if="error || !post" class="text-center py-16 px-5 flex flex-col items-center gap-4">
      <h2 class="text-2xl font-semibold">Улов не знайдено <i class="fa-solid fa-lock"></i></h2>
      <p class="text-gray-600">{{ error || 'Цей пост не існує або був видалений.' }}</p>
      <n-button type="primary" @click="router.push('/')">На головну стрічку</n-button>
    </div>

    <div v-else>
      <div class="mb-4">
        <n-button text @click="router.push('/')">← Назад до стрічки</n-button>
      </div>

      <h1 class="text-3xl font-bold mb-4 text-gray-800">{{ post.title }}</h1>

      <ImageCarousel :images="post.images || []" />

      <div class="bg-gray-50 border border-gray-200 rounded-xl p-5 my-6">
        <h3 class="font-semibold text-lg mb-3">Деталі улову</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 text-gray-700">
          <div v-if="post.fishType"><strong class="font-medium text-gray-900">Вид риби:</strong> {{ post.fishType }}</div>
          <div v-if="post.weight"><strong class="font-medium text-gray-900">Вага:</strong> {{ post.weight }}</div>
          <div v-if="post.bait"><strong class="font-medium text-gray-900">Приманка:</strong> {{ post.bait }}</div>
          <div v-if="post.createdAt"><strong class="font-medium text-gray-900">Дата:</strong> {{ post.createdAt }}</div>
        </div>

        <p v-if="post.content || post.description" class="mt-3 leading-relaxed text-gray-800">
          {{ post.content || post.description }}
        </p>

        <div v-if="post.tags && post.tags.length > 0" class="flex flex-wrap gap-2 mt-4">
          <span v-for="tag in post.tags" :key="tag" class="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md text-sm font-medium">
            #{{ tag }}
          </span>
        </div>
      </div>

      <div class="my-5 flex items-center justify-between">
        <div>
          <span v-if="post.isLocationHidden" class="inline-block px-3.5 py-2 rounded-lg font-medium bg-yellow-100 text-yellow-800">
            Місце приховане <i class="fa-solid fa-lock"></i>
          </span>
          <span v-else class="inline-block px-3.5 py-2 rounded-lg font-medium bg-green-100 text-green-800">
            📍 {{ post.locationName || 'Локація вказана' }}
          </span>
        </div>

        <div class="bg-white border border-gray-200 rounded-lg px-4 py-2 shadow-sm flex items-center gap-3">
          <LikeButton 
            :postId="post.id" 
            :initialLiked="post.likedByMe ?? false" 
            :initialCount="post.likesCount || 0" 
            @update="handleLikeUpdate"
          />
          <div class="h-6 w-px bg-gray-200"></div>
          <BookmarkButton
            :postId="post.id"
            :modelValue="post.bookmarkedByMe ?? false"
            @update:modelValue="handleBookmarkUpdate"
          />
        </div>
      </div>

      <div v-if="isAuthor(post.authorId)" class="flex gap-3 my-6 pt-4 border-t border-gray-200">
        <n-button type="error" ghost @click="handleDelete">Видалити улов</n-button>
        <n-button type="primary" ghost @click="router.push(`/post/${post.id}/edit`)">
          Редагувати
        </n-button>
      </div>

      <div class="mt-8">
        <h3 class="text-xl font-semibold mb-3">Коментарі</h3>
        <div class="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-5 text-center text-gray-500 mt-3">
          <p>Секція коментарів перебуває в розробці...</p>
        </div>
      </div>
    </div>
  </div>
</template>