<script setup lang="ts">
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePost } from '../composables/usePost'
import ImageCarousel from '../components/ImageCarousel.vue'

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
</script>

<template>
  <div class="post-page-container">
    <div v-if="loading" class="loading-state">
      <n-spin size="large" />
      <p>Завантаження улову...</p>
    </div>

    <div v-else-if="error || !post" class="error-state">
      <h2>Улов не знайдено 🔒</h2>
      <p>{{ error || 'Цей пост не існує або був видалений.' }}</p>
      <n-button type="primary" @click="router.push('/')">На головну стрічку</n-button>
    </div>

    <div v-else class="post-content">
      <div class="back-link">
        <n-button text @click="router.push('/')">← Назад до стрічки</n-button>
      </div>

      <h1 class="post-title">{{ post.title }}</h1>

     
      <ImageCarousel :images="post.images || []" />

      <div class="details-card">
        <h3>Деталі улову</h3>
        <div class="details-grid">
          <div v-if="post.fishType"><strong>Вид риби:</strong> {{ post.fishType }}</div>
          <div v-if="post.weight"><strong>Вага:</strong> {{ post.weight }}</div>
          <div v-if="post.bait"><strong>Приманка:</strong> {{ post.bait }}</div>
          <div v-if="post.createdAt"><strong>Дата:</strong> {{ post.createdAt }}</div>
        </div>

        <p v-if="post.content || post.description" class="post-description">
          {{ post.content || post.description }}
        </p>

        <div v-if="post.tags && post.tags.length > 0" class="tags">
          <span v-for="tag in post.tags" :key="tag" class="tag">#{{ tag }}</span>
        </div>
      </div>

      <div class="location-badge-container">
        <span v-if="post.isLocationHidden" class="badge hidden">
          Місце приховане 🔒
        </span>
        <span v-else class="badge visible">
          📍 {{ post.locationName || 'Локація вказана' }}
        </span>
      </div>

      <div v-if="isAuthor(post.authorId)" class="author-actions">
        <n-button type="error" ghost @click="handleDelete">Видалити улов</n-button>
        <n-button type="primary" ghost @click="router.push(`/post/${post.id}/edit`)">
          Редагувати
        </n-button>
      </div>

      <div class="comments-section">
        <h3>Коментарі</h3>
        <div class="comments-placeholder-box">
          <p>Секція коментарів перебуває в розробці...</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.post-page-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
}
.loading-state, .error-state {
  text-align: center;
  padding: 60px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}
.back-link {
  margin-bottom: 16px;
}
.post-title {
  font-size: 28px;
  margin-bottom: 16px;
}
.details-card {
  background: #fafafa;
  border: 1px solid #eee;
  border-radius: 12px;
  padding: 20px;
  margin: 20px 0;
}
.details-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
.post-description {
  margin-top: 12px;
  line-height: 1.6;
  color: #333;
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}
.tag {
  background: #eef2f7;
  color: #2b6cb0;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 13px;
}
.location-badge-container {
  margin: 20px 0;
}
.badge {
  display: inline-block;
  padding: 8px 14px;
  border-radius: 8px;
  font-weight: 500;
}
.badge.hidden {
  background: #fff3cd;
  color: #856404;
}
.badge.visible {
  background: #d4edda;
  color: #155724;
}
.author-actions {
  display: flex;
  gap: 12px;
  margin: 24px 0;
  padding-top: 16px;
  border-top: 1px solid #eee;
}
.comments-section {
  margin-top: 32px;
}
.comments-placeholder-box {
  background: #f9f9f9;
  border: 1px dashed #ccc;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  color: #666;
  margin-top: 12px;
}
</style>