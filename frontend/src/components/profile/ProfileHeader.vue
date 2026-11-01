<script setup lang="ts">
import { NButton, NTag } from 'naive-ui';
import type { UserProfile } from '../../types/types/profile.type';

defineProps<{
  profile: UserProfile;
  isOwner: boolean;
}>();

const emit = defineEmits<{
  (e: 'edit'): void;
}>();
</script>

<template>
  <div class="relative overflow-hidden rounded-2xl border border-border bg-bg-secondary">
    <div class="h-48 w-full bg-bg-tertiary sm:h-64 relative">
      <img
        v-if="profile.coverUrl"
        :src="profile.coverUrl"
        alt="Cover"
        class="h-full w-full object-cover"
      />
      <div v-else class="h-full w-full bg-gradient-to-r from-accent/20 to-accent-2/20"></div>
    </div>

    <div class="relative px-6 pb-6 pt-4 sm:px-8">
      <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-16 sm:-mt-20 mb-4">
        <div class="relative h-24 w-24 sm:h-32 sm:w-32 rounded-full border-4 border-bg-secondary bg-bg-tertiary overflow-hidden flex-shrink-0 shadow-xl">
          <img
            v-if="profile.avatarUrl"
            :src="profile.avatarUrl"
            :alt="profile.displayName"
            class="h-full w-full object-cover"
          />
          <div v-else class="flex h-full w-full items-center justify-center text-3xl font-bold text-accent">
            <i class="fa-solid fa-user"></i>
          </div>
        </div>

        <div v-if="isOwner" class="mt-2 sm:mt-0">
          <n-button type="primary" secondary @click="emit('edit')">
            <template #icon>
              <i class="fa-solid fa-pen-to-square"></i>
            </template>
            Редагувати профіль
          </n-button>
        </div>
      </div>

      <div class="space-y-3">
        <div>
          <h1 class="text-2xl font-bold text-text-primary sm:text-3xl">
            {{ profile.displayName }}
          </h1>
          <p class="text-sm text-text-secondary">@{{ profile.username }}</p>
        </div>

        <p v-if="profile.bio" class="text-sm leading-relaxed text-text-primary max-w-2xl">
          {{ profile.bio }}
        </p>

        <div class="flex flex-wrap gap-2 pt-2">
          <n-tag v-if="profile.experienceLevel" type="info" size="small" round>
            <template #icon><i class="fa-solid fa-award"></i></template>
            {{ profile.experienceLevel }}
          </n-tag>
          <n-tag v-if="profile.favoriteFishingType" type="success" size="small" round>
            <template #icon><i class="fa-solid fa-fish"></i></template>
            {{ profile.favoriteFishingType }}
          </n-tag>
        </div>
      </div>
    </div>
  </div>
</template>