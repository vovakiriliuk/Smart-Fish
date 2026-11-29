<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <main class="flex min-h-[65vh] items-center justify-center px-4 py-16 text-center">
    <div class="max-w-md">
      <p class="text-8xl font-black tracking-tight text-accent/30">404</p>
      <h1 class="mt-4 text-3xl font-bold">Сторінку не знайдено</h1>
      <p class="mt-3 text-text-secondary">
        Можливо, посилання застаріло або сторінка була переміщена.
      </p>
      <button
        type="button"
        class="mt-7 rounded-xl bg-accent px-5 py-3 font-semibold text-white transition hover:bg-accent-2"
        @click="router.push('/')"
      >
        Повернутися на головну
      </button>
    </div>
  </main>
</template>
