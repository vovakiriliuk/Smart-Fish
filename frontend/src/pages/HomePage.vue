<script setup lang="ts">
import PostCard from '../components/PostCard.vue'
import { mockPosts } from '../data/mockPosts'
</script>

<template>
  <div class="relative overflow-hidden">
    <!-- Світіння на фоні -->
    <div class="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-accent/20 blur-3xl"></div>
    <div class="pointer-events-none absolute top-20 right-0 h-72 w-72 rounded-full bg-accent-2/20 blur-3xl"></div>

    <!-- Hero -->
    <section class="relative mx-auto max-w-3xl px-4 py-20 text-center">
      <p class="mb-4 text-5xl">🐟</p>
      <h1 class="mb-4 text-4xl font-bold sm:text-5xl">
        Ласкаво просимо до
        <span class="bg-linear-to-r from-accent to-accent-2 bg-clip-text text-transparent">
          Smartfish
        </span>
      </h1>
      <p class="mx-auto mb-8 max-w-xl text-lg text-text-secondary">
        Соціальна платформа для рибалок. Діліться уловами, відмічайте місця на карті
        та знаходьте однодумців.
      </p>
      <div class="flex flex-wrap justify-center gap-3">
        <n-button type="primary" size="large">Приєднатися</n-button>
        <n-button size="large">Увійти</n-button>
      </div>
    </section>

    <!-- Стрічка -->
    <section class="relative mx-auto max-w-2xl px-4 pb-16">
      <h2 class="mb-4 text-[22px] font-semibold">🔥 Популярне</h2>
      <div class="flex flex-col gap-4">
        <PostCard v-for="post in mockPosts" :key="post.id" :post="post" />
      </div>
    </section>
  </div>
</template>