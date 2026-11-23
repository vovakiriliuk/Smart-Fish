<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NSpin } from 'naive-ui'
import { AdminService } from '../services/AdminService'

const router = useRouter(); const stats = ref<Record<string, number>>({}); const loading = ref(true); const error = ref('')
onMounted(async () => { try { stats.value = (await AdminService.getStats()).data } catch (e: any) { error.value = e.response?.data?.message || 'Не вдалося завантажити статистику' } finally { loading.value = false } })
</script>
<template><div class="min-h-screen bg-bg-primary text-text-primary px-4 py-8"><div class="max-w-6xl mx-auto"><div class="flex items-center justify-between mb-8"><div><p class="text-accent text-sm font-semibold uppercase tracking-widest">SmartFish</p><h1 class="text-3xl font-bold">Адмін-панель</h1></div><n-button type="primary" @click="router.push('/admin/users')">Керування користувачами</n-button></div><n-spin v-if="loading" size="large" /><p v-else-if="error" class="text-red-400">{{ error }}</p><div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><div v-for="item in [{ key: 'users', label: 'Всього користувачів', icon: '👥' }, { key: 'activeUsers', label: 'Активних користувачів', icon: '✅' }, { key: 'posts', label: 'Публікацій', icon: '🎣' }, { key: 'comments', label: 'Коментарів', icon: '💬' }]" :key="item.key" class="rounded-2xl border border-border bg-bg-secondary p-6 shadow-lg"><div class="text-2xl mb-4">{{ item.icon }}</div><div class="text-3xl font-bold">{{ stats[item.key] ?? 0 }}</div><div class="text-text-secondary mt-1">{{ item.label }}</div></div></div></div></div></template>
