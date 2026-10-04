<script setup lang="ts">
import type { Post } from '../data/mockPosts'

defineProps<{ post: Post }>()
</script>

<template>
  <article
    class="rounded-2xl border border-border bg-bg-secondary p-5 transition
           hover:-translate-y-0.5 hover:border-accent/60 hover:bg-bg-tertiary"
  >
    <header class="mb-3 flex items-center gap-3">
      <div
        class="flex h-10 w-10 items-center justify-center rounded-full
               bg-linear-to-br from-accent to-accent-2 font-bold text-bg-primary"
      >
        {{ post.author.displayName[0] }}
      </div>
      <div>
        <p class="font-semibold leading-tight">{{ post.author.displayName }}</p>
        <p class="text-sm text-text-muted">@{{ post.author.username }}</p>
      </div>
    </header>

    <p class="mb-3 text-[15px] leading-relaxed">{{ post.text }}</p>

    <p v-if="post.location" class="mb-3 text-sm text-accent-2">
      <span v-if="post.location.isHidden">Місце приховане 🔒</span>
      <span v-else>📍 {{ post.location.name }}</span>
    </p>

    <div class="mb-4 flex flex-wrap gap-2">
      <span
        v-for="tag in post.tags"
        :key="tag"
        class="rounded-full bg-accent/10 px-3 py-1 text-xs text-accent"
      >
        #{{ tag }}
      </span>
    </div>

    <footer class="flex gap-5 border-t border-border pt-3 text-sm text-text-secondary">
      <span>❤️ {{ post.likesCount }}</span>
      <span>💬 {{ post.commentsCount }}</span>
    </footer>
  </article>
</template>