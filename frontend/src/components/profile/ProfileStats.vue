<script setup lang="ts">
import { ref } from 'vue'
import type { ProfileStats } from '../../types/interfaces/profile.interface'
import FollowListModal from './FollowListModal.vue'

const props = defineProps<{
  stats: ProfileStats
  username: string
}>()

const showFollowers = ref(false)
const showFollowing = ref(false)
</script>

<template>
  <div
    class="grid grid-cols-2 gap-4 sm:grid-cols-4 rounded-2xl border border-border bg-bg-secondary p-4 sm:p-6 text-center"
  >
    <div class="flex flex-col items-center">
      <span class="text-2xl font-bold text-text-primary sm:text-3xl">{{ stats.postsCount }}</span>
      <span class="text-xs text-text-secondary">Постів</span>
    </div>

    <button
      type="button"
      class="flex flex-col items-center border-l border-border/60 cursor-pointer hover:opacity-70 transition"
      @click="showFollowers = true"
    >
      <span class="text-2xl font-bold text-text-primary sm:text-3xl">{{
        stats.followersCount
      }}</span>
      <span class="text-xs text-text-secondary">Читачів</span>
    </button>

    <button
      type="button"
      class="flex flex-col items-center border-l border-border/60 cursor-pointer hover:opacity-70 transition"
      @click="showFollowing = true"
    >
      <span class="text-2xl font-bold text-text-primary sm:text-3xl">{{
        stats.followingCount
      }}</span>
      <span class="text-xs text-text-secondary">Підписок</span>
    </button>

    <div class="flex flex-col items-center border-l border-border/60">
      <span class="text-2xl font-bold text-accent sm:text-3xl">{{ stats.totalLikes }}</span>
      <span class="text-xs text-text-secondary">Вподобань</span>
    </div>
  </div>

  <FollowListModal v-model:show="showFollowers" :username="username" mode="followers" />
  <FollowListModal v-model:show="showFollowing" :username="username" mode="following" />
</template>
