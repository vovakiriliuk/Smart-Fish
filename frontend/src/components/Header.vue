<script setup lang="ts">
import Navbar from './Navbar.vue'
</script>

<template>
  <header class="border-b border-border/80 bg-bg-primary/90 shadow-lg shadow-black/10 backdrop-blur-xl">
    <div class="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      <router-link to="/" class="flex shrink-0 items-center gap-2.5" aria-label="SmartFish — на головну">
        <img class="h-10 w-10 rounded-full object-cover ring-1 ring-accent/40 sm:h-11 sm:w-11" src="../assets/logo-fish.jpg" alt="SmartFish" />
        <span class="text-xl font-bold tracking-tight sm:text-2xl"><span class="text-green-500">Smart</span><span class="text-text-primary">Fish</span></span>
      </router-link>
      <Navbar />
    </div>
  </header>
</template>
