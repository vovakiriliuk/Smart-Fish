<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NIcon } from 'naive-ui'
import { ArrowForwardOutline, SearchOutline } from '@vicons/ionicons5'
import { routes } from '../routes/routes'
import Navbar from './Navbar.vue'

const router = useRouter()
const route = useRoute()

const searchQuery = ref('')

watch(
  () => route.query.q,
  (newQ) => {
    if (route.path === routes.SEARCH) {
      searchQuery.value = typeof newQ === 'string' ? newQ : ''
    }
  },
  { immediate: true }
)

const handleSearchSubmit = () => {
  const trimmed = searchQuery.value.trim()
  if (trimmed) {
    router.push({ path: routes.SEARCH, query: { q: trimmed } })
  } else {
    router.push(routes.SEARCH)
  }
}
</script>

<template>
  <header
    class="border-b border-border/80 bg-bg-primary/90 shadow-lg shadow-black/10 backdrop-blur-xl z-50"
  >
    <div class="page-container flex min-h-16 items-center justify-between gap-4">
      <router-link
        :to="routes.HOME"
        class="flex shrink-0 items-center gap-2.5"
        aria-label="SmartFish — на головну"
      >
        <img
          class="h-10 w-10 rounded-full object-cover ring-1 ring-accent/40 sm:h-11 sm:w-11"
          src="../assets/logo-fish.jpg"
          alt="SmartFish"
        />
        <span class="text-xl font-bold tracking-tight sm:text-2xl"
          ><span class="text-green-500">Smart</span
          ><span class="text-text-primary">Fish</span></span
        >
      </router-link>

      <form
        class="hidden md:flex flex-1 max-w-md items-center"
        role="search"
        @submit.prevent="handleSearchSubmit"
      >
        <div
          class="flex w-full items-center gap-2 rounded-xl border border-border bg-bg-tertiary/80 px-3 py-1.5 transition focus-within:border-accent focus-within:bg-bg-tertiary"
        >
          <span class="flex shrink-0 items-center text-text-muted">
            <n-icon size="16">
              <search-outline />
            </n-icon>
          </span>
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Пошук уловів, рибалок, тегів..."
            aria-label="Пошук по сайту"
            class="min-w-0 flex-1 bg-transparent py-0.5 text-sm text-text-primary outline-none placeholder:text-text-muted"
          />
          <button
            type="submit"
            aria-label="Перейти до пошуку"
            class="flex shrink-0 items-center justify-center rounded-lg p-1 text-text-secondary transition hover:bg-bg-secondary hover:text-accent cursor-pointer"
          >
            <n-icon size="16">
              <arrow-forward-outline />
            </n-icon>
          </button>
        </div>
      </form>

      <Navbar />
    </div>
  </header>
</template>
