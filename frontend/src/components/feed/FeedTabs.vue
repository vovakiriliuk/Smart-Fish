<script setup lang="ts">
import type { FeedTab } from '../../composables/useFeed'

defineProps<{
  modelValue: FeedTab
  isAuthenticated?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: FeedTab): void
}>()

const tabs: { key: FeedTab; label: string; icon: string; requiresAuth?: boolean }[] = [
  { key: 'popular', label: 'Популярне', icon: 'fa-solid fa-fire' },
  { key: 'latest', label: 'Свіже', icon: 'fa-solid fa-clock' },
  { key: 'following', label: 'Підписки', icon: 'fa-solid fa-user-group', requiresAuth: true },
]

const selectTab = (key: FeedTab) => {
  emit('update:modelValue', key)
}
</script>

<template>
  <div class="flex items-center justify-center sm:justify-start">
    <div
      class="inline-flex p-1.5 bg-bg-secondary rounded-2xl border border-border shadow-inner max-w-full overflow-x-auto gap-1"
    >
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        @click="selectTab(tab.key)"
        class="flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap"
        :class="[
          modelValue === tab.key
            ? 'bg-linear-to-r from-accent to-accent-2 text-bg-primary shadow-sm'
            : 'text-text-muted hover:text-text-primary hover:bg-bg-tertiary',
        ]"
      >
        <i :class="tab.icon" class="text-xs"></i>
        <span>{{ tab.label }}</span>
        <span
          v-if="tab.requiresAuth && !isAuthenticated"
          class="text-[10px] px-1.5 py-0.2 rounded-full border border-border/80 text-text-muted bg-bg-primary/50"
          title="Потрібен вхід"
        >
          <i class="fa-solid fa-lock text-[9px]"></i>
        </span>
      </button>
    </div>
  </div>
</template>
