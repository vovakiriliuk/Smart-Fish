<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NSpin } from 'naive-ui'
import { ADMIN_RECENT_CARDS, ADMIN_STAT_CARDS } from '../constants/admin.constants'
import { routes } from '../routes/routes'
import { AdminService } from '../services/AdminService'
import type { AdminStatsResponse } from '../types/interfaces/admin.interface'

const router = useRouter()
const stats = ref<AdminStatsResponse | null>(null)
const loading = ref(true)
const error = ref('')

const fetchStats = async () => {
  loading.value = true
  error.value = ''
  try {
    const response = await AdminService.getStats()
    stats.value = response.data
  } catch (e: any) {
    error.value = e.response?.data?.message || 'Не вдалося завантажити статистику'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  void fetchStats()
})
</script>

<template>
  <main class="min-h-screen bg-bg-primary py-8 text-text-primary">
    <div class="page-container space-y-8">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase tracking-widest text-accent">SmartFish</p>
          <h1 class="text-3xl font-bold">Адмін-панель</h1>
        </div>
        <n-button type="primary" @click="router.push(routes.ADMIN_USERS)">
          Керування користувачами
        </n-button>
      </div>

      <div v-if="loading" class="flex flex-col items-center justify-center gap-3 py-16 text-text-secondary">
        <n-spin size="large" />
        <p class="text-sm">Завантаження статистики...</p>
      </div>

      <div
        v-else-if="error"
        class="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center space-y-3"
      >
        <p class="text-red-400">{{ error }}</p>
        <n-button type="primary" ghost @click="fetchStats">Повторити</n-button>
      </div>

      <template v-else-if="stats">
        <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="item in ADMIN_STAT_CARDS"
            :key="item.key"
            class="rounded-2xl border border-border bg-bg-secondary p-6 shadow-lg"
          >
            <div class="mb-4 text-2xl" :class="item.accentClass || 'text-accent'">
              <i :class="item.icon"></i>
            </div>
            <div class="text-3xl font-bold">{{ stats[item.key] ?? 0 }}</div>
            <div class="mt-1 text-text-secondary">{{ item.label }}</div>
          </div>
        </section>

        <section v-if="stats.recent7d" class="space-y-4">
          <h2 class="text-xl font-bold">Активність за останні 7 днів</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div
              v-for="item in ADMIN_RECENT_CARDS"
              :key="item.key"
              class="rounded-2xl border border-border bg-bg-secondary p-5"
            >
              <div class="mb-2 flex items-center gap-2 text-accent-2">
                <i :class="item.icon"></i>
                <span class="text-xs font-medium uppercase tracking-wider text-text-muted">
                  7 днів
                </span>
              </div>
              <div class="text-2xl font-bold">{{ stats.recent7d[item.key] ?? 0 }}</div>
              <div class="mt-1 text-sm text-text-secondary">{{ item.label }}</div>
            </div>
          </div>
        </section>
      </template>
    </div>
  </main>
</template>
