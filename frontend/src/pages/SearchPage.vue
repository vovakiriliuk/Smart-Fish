<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { routes } from '../routes/routes'

const router = useRouter()
const query = ref('')

const submit = () => {
  const value = query.value.trim().replace(/^#/, '')
  if (!value) return
  router.push(`/tags/${encodeURIComponent(value.toLowerCase())}`)
}
</script>

<template>
  <main class="min-h-screen bg-bg-primary py-12 text-text-primary">
    <div class="content-container">
      <div class="rounded-3xl border border-border bg-bg-secondary p-6 shadow-xl sm:p-10">
        <p class="text-sm font-semibold uppercase tracking-widest text-accent">SmartFish</p>
        <h1 class="mt-2 text-3xl font-bold">Пошук</h1>
        <p class="mt-2 text-text-secondary">Знайдіть публікації за хештегом.</p>
        <form class="mt-7 flex flex-col gap-3 sm:flex-row" @submit.prevent="submit">
          <label class="sr-only" for="search-query">Пошуковий запит</label>
          <input
            id="search-query"
            v-model="query"
            type="search"
            placeholder="Наприклад, щука або спінінг"
            class="min-w-0 flex-1 rounded-xl border border-border bg-bg-tertiary px-4 py-3 text-text-primary outline-none transition placeholder:text-text-muted focus:border-accent"
          />
          <button
            type="submit"
            class="rounded-xl bg-accent px-5 py-3 font-semibold text-white transition hover:bg-accent-2"
          >
            Знайти
          </button>
        </form>
        <router-link
          :to="routes.HOME"
          class="mt-5 inline-block text-sm text-text-secondary hover:text-accent"
          >← Повернутися до стрічки</router-link
        >
      </div>
    </div>
  </main>
</template>
