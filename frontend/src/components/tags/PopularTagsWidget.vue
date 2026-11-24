<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { NSpin } from 'naive-ui'
import { TagService } from '../../services/TagService'
import type { PopularTag } from '../../types/types/tag.type'

const tags = ref<PopularTag[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const getTagSlug = (name: string) => encodeURIComponent(name.replace(/^#/, '').trim().toLowerCase())

const formatTagLabel = (name: string) => name.replace(/^#/, '').trim()

onMounted(async () => {
  loading.value = true
  error.value = null
  try {
    const { data } = await TagService.getPopularTags()
    tags.value = data
  } catch {
    error.value = 'Не вдалося завантажити популярні теги'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <aside class="rounded-2xl border border-border bg-bg-secondary p-4 space-y-4">
    <h2 class="text-base font-bold text-text-primary">Популярні теги</h2>

    <div v-if="loading" class="py-6 text-center">
      <n-spin size="small" />
    </div>

    <div v-else-if="error" class="text-xs text-text-secondary">
      {{ error }}
    </div>

    <div v-else-if="tags.length === 0" class="text-xs text-text-secondary">
      Тегів поки немає
    </div>

    <div v-else class="flex flex-wrap gap-2">
      <router-link
        v-for="item in tags"
        :key="item.name"
        :to="`/tags/${getTagSlug(item.name)}`"
        class="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg-tertiary px-3 py-1 text-xs text-text-primary transition hover:border-accent hover:text-accent"
      >
        <span>#{{ formatTagLabel(item.name) }}</span>
        <span class="text-[11px] text-text-muted">{{ item.postsCount }}</span>
      </router-link>
    </div>
  </aside>
</template>