<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NSpin } from 'naive-ui'
import { NotificationService } from '../services/NotificationService'
import type { AppNotification } from '../types/types/notification.type'

const router = useRouter()
const items = ref<AppNotification[]>([])
const nextCursor = ref<string | null>(null)
const loading = ref(true)
const loadingMore = ref(false)
const error = ref('')

const load = async (cursor?: string) => {
  if (cursor) loadingMore.value = true
  else loading.value = true
  error.value = ''
  try {
    const response = await NotificationService.list(cursor)
    items.value = cursor ? [...items.value, ...response.data.data] : response.data.data
    nextCursor.value = response.data.meta.nextCursor
  } catch {
    error.value = 'Не вдалося завантажити сповіщення'
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

const markAllRead = async () => {
  await NotificationService.markAllRead()
  items.value = items.value.map((item) => ({ ...item, isRead: true }))
}

const openNotification = async (item: AppNotification) => {
  if (!item.isRead) {
    item.isRead = true
    await NotificationService.markRead(item._id).catch(() => { item.isRead = false })
  }
  if (item.post?._id) await router.push(`/post/${item.post._id}`)
  else if (item.sender?.username) await router.push(`/profile/${encodeURIComponent(item.sender.username)}`)
}

const formatDate = (date: string) => new Intl.DateTimeFormat('uk-UA', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date))

onMounted(() => load())
</script>

<template>
  <main class="min-h-screen px-4 py-8 text-text-primary sm:px-6 lg:px-8">
    <div class="mx-auto max-w-3xl">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div><p class="text-sm font-semibold uppercase tracking-widest text-accent">SmartFish</p><h1 class="text-3xl font-bold">Сповіщення</h1></div>
        <n-button quaternary :disabled="!items.some((item) => !item.isRead)" @click="markAllRead">Позначити все прочитаним</n-button>
      </div>
      <div v-if="loading" class="flex justify-center py-16"><n-spin size="large" /></div>
      <div v-else-if="error" class="rounded-2xl border border-border bg-bg-secondary p-8 text-center"><p class="text-red-400">{{ error }}</p><n-button class="mt-4" type="primary" @click="load()">Повторити</n-button></div>
      <div v-else-if="!items.length" class="rounded-2xl border border-border bg-bg-secondary p-10 text-center text-text-secondary"><i class="fa-regular fa-bell mb-3 text-3xl" /><p>Поки немає нових сповіщень</p></div>
      <div v-else class="overflow-hidden rounded-2xl border border-border bg-bg-secondary">
        <button v-for="item in items" :key="item._id" type="button" class="flex w-full items-start gap-3 border-b border-border/70 p-4 text-left transition last:border-0 hover:bg-bg-tertiary" :class="!item.isRead ? 'bg-accent/5' : ''" @click="openNotification(item)">
          <span class="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent"><i :class="item.type === 'like' ? 'fa-solid fa-heart' : item.type === 'follow' ? 'fa-solid fa-user-plus' : 'fa-solid fa-comment'" /></span>
          <span class="min-w-0 flex-1"><strong class="block text-sm text-text-primary">{{ item.message }}</strong><span class="mt-1 block text-xs text-text-muted">{{ item.sender?.displayName || item.sender?.username || 'Користувач' }} · {{ formatDate(item.createdAt) }}</span></span>
          <span v-if="!item.isRead" class="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" aria-label="Непрочитане" />
        </button>
      </div>
      <div v-if="nextCursor" class="mt-5 flex justify-center"><n-button :loading="loadingMore" @click="load(nextCursor || undefined)">Завантажити ще</n-button></div>
    </div>
  </main>
</template>
