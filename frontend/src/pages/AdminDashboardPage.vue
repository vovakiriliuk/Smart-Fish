<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NSpin } from 'naive-ui'
import { AdminService } from '../services/AdminService'

const router = useRouter()
const stats = ref<Record<string, any>>({})
const loading = ref(true)
const error = ref('')

const statCards = [
  { key: 'users', label: 'Всього користувачів', icon: 'fa-solid fa-users' },
  { key: 'activeUsers', label: 'Активних користувачів', icon: 'fa-solid fa-circle-check' },
  { key: 'posts', label: 'Публікацій', icon: 'fa-solid fa-fish-fins' },
  { key: 'comments', label: 'Коментарів', icon: 'fa-solid fa-comments' },
]

onMounted(async () => {
  try {
    const response = await AdminService.getStats()
    stats.value = response.data
  } catch (e: any) {
    error.value = e.response?.data?.message || 'Не вдалося завантажити статистику'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen bg-bg-primary py-8 text-text-primary">
    <div class="page-container">
      <div class="mb-8 flex items-center justify-between">
        <div>
          <p class="text-sm font-semibold uppercase tracking-widest text-accent">SmartFish</p>
          <h1 class="text-3xl font-bold">Адмін-панель</h1>
        </div>
        <n-button type="primary" @click="router.push('/admin/users')">
          Керування користувачами
        </n-button>
      </div>

      <n-spin v-if="loading" size="large" />
      <p v-else-if="error" class="text-red-400">{{ error }}</p>

      <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="item in statCards"
          :key="item.key"
          class="rounded-2xl border border-border bg-bg-secondary p-6 shadow-lg"
        >
          <div class="mb-4 text-2xl text-accent">
            <i :class="item.icon"></i>
          </div>
          <div class="text-3xl font-bold">{{ stats[item.key] ?? 0 }}</div>
          <div class="mt-1 text-text-secondary">{{ item.label }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
