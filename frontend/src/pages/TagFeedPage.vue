<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { NSpin, NButton } from 'naive-ui';
import { TagService } from '../services/TagService';
import type { Post } from '../types/post';

const route = useRoute();

const tag = ref(String(route.params.tag || ''));
const posts = ref<Post[]>([]);
const totalCount = ref(0);
const nextCursor = ref<string | null>(null);
const loading = ref(false);
const loadingMore = ref(false);
const error = ref<string | null>(null);

const fetchInitial = async () => {
  if (!tag.value) return;
  loading.value = true;
  error.value = null;
  posts.value = [];
  nextCursor.value = null;

  try {
    const { data } = await TagService.getPostsByTag(tag.value);
    const fetchedPosts = data.posts ?? data.data ?? [];
    posts.value = fetchedPosts;
    totalCount.value =
      data.totalCount ??
      data.meta?.totalCount ??
      fetchedPosts.length;
    nextCursor.value = data.nextCursor ?? data.meta?.nextCursor ?? null;
  } catch {
    error.value = 'Не вдалося завантажити публікації за тегом';
  } finally {
    loading.value = false;
  }
};

const fetchMore = async () => {
  if (!nextCursor.value || loadingMore.value || loading.value) return;
  loadingMore.value = true;

  try {
    const { data } = await TagService.getPostsByTag(tag.value, nextCursor.value);
    const fetchedPosts = data.posts ?? data.data ?? [];
    posts.value.push(...fetchedPosts);
    if (data.totalCount !== undefined) {
      totalCount.value = data.totalCount;
    } else if (data.meta?.totalCount !== undefined) {
      totalCount.value = data.meta.totalCount;
    } else {
      totalCount.value = posts.value.length;
    }
    nextCursor.value = data.nextCursor ?? data.meta?.nextCursor ?? null;
  } finally {
    loadingMore.value = false;
  }
};

const handleScroll = () => {
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 200) {
    fetchMore();
  }
};

watch(
  () => route.params.tag,
  (newTag) => {
    tag.value = String(newTag || '');
    fetchInitial();
  }
);

onMounted(() => {
  fetchInitial();
  window.addEventListener('scroll', handleScroll);
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<template>
  <main class="min-h-screen bg-bg-primary px-4 py-8 text-text-primary sm:px-6 lg:px-8">
    <div class="mx-auto max-w-4xl space-y-6">
      <div class="rounded-2xl border border-border bg-bg-secondary p-6">
        <h1 class="text-2xl font-bold text-accent sm:text-3xl">#{{ tag }}</h1>
        <p class="mt-1 text-sm text-text-secondary">Публікацій: {{ totalCount }}</p>
      </div>

      <div v-if="loading" class="py-12 text-center">
        <n-spin size="large" />
      </div>

      <div v-else-if="error" class="rounded-2xl border border-border bg-bg-secondary p-8 text-center space-y-4">
        <p class="text-text-secondary">{{ error }}</p>
        <n-button type="primary" @click="fetchInitial">Повторити</n-button>
      </div>

      <div v-else-if="posts.length === 0" class="rounded-2xl border border-border bg-bg-secondary p-8 text-center text-text-secondary">
        За цим тегом поки немає публікацій
      </div>

      <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <router-link
          v-for="post in posts"
          :key="post._id || post.id"
          :to="'/post/' + (post._id || post.id)"
          class="rounded-2xl border border-border bg-bg-secondary p-4 transition hover:border-accent/60"
        >
          <div class="mb-3 h-40 overflow-hidden rounded-xl bg-bg-tertiary flex items-center justify-center text-text-muted">
            <img
              v-if="post.images && post.images.length > 0"
              :src="post.images[0]"
              :alt="post.title"
              class="h-full w-full object-cover"
            />
            <i v-else class="fa-solid fa-image text-3xl"></i>
          </div>
          <h2 class="font-semibold text-text-primary line-clamp-1">{{ post.title }}</h2>
          <p v-if="post.description" class="mt-1 text-xs text-text-secondary line-clamp-2">
            {{ post.description }}
          </p>
        </router-link>
      </div>

      <div v-if="loadingMore" class="py-4 text-center">
        <n-spin size="medium" />
      </div>
    </div>
  </main>
</template>
