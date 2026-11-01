<script setup lang="ts">
import type { ProfileStats } from '../../types/types/profile.type';

defineProps<{
  stats: ProfileStats;
}>();
</script>

<template>
  <div class="grid grid-cols-2 gap-4 sm:grid-cols-4 rounded-2xl border border-border bg-bg-secondary p-4 sm:p-6 text-center">
    <div class="flex flex-col items-center">
      <span class="text-2xl font-bold text-text-primary sm:text-3xl">{{ stats.postsCount }}</span>
      <span class="text-xs text-text-secondary">Постів</span>
    </div>

    <div class="flex flex-col items-center border-l border-border/60">
      <span class="text-2xl font-bold text-text-primary sm:text-3xl">{{ stats.followersCount }}</span>
      <span class="text-xs text-text-secondary">Читачів</span>
    </div>

    <div class="flex flex-col items-center border-l border-border/60">
      <span class="text-2xl font-bold text-text-primary sm:text-3xl">{{ stats.followingCount }}</span>
      <span class="text-xs text-text-secondary">Підписок</span>
    </div>

    <div class="flex flex-col items-center border-l border-border/60">
      <span class="text-2xl font-bold text-accent sm:text-3xl">{{ stats.totalLikes }}</span>
      <span class="text-xs text-text-secondary">Вподобань</span>
    </div>
  </div>
</template>