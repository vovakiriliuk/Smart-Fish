<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { NSpin } from 'naive-ui';

interface Post {
  id: string;
  title: string;
  imageUrl?: string;
  likesCount: number;
  commentsCount: number;
}

defineProps<{
  username: string;
}>();

const posts = ref<Post[]>([]);
const loading = ref(false);
const hasMore = ref(true);

const loadMorePosts = () => {
  if (loading.value || !hasMore.value) return;
  loading.value = true;
  setTimeout(() => {
    const newPosts: Post[] = [
      { id: String(posts.value.length + 1), title: 'Ранковий вилов щуки', likesCount: 15, commentsCount: 3 },
      { id: String(posts.value.length + 2), title: 'Чудове місце на річці', likesCount: 24, commentsCount: 7 }
    ];
    posts.value.push(...newPosts);
    if (posts.value.length >= 10) {
      hasMore.value = false;
    }
    loading.value = false;
  }, 800);
};

const handleScroll = () => {
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 200) {
    loadMorePosts();
  }
};

onMounted(() => {
  loadMorePosts();
  window.addEventListener('scroll', handleScroll);
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<template>
  <div class="space-y-6">
    <h2 class="text-xl font-bold text-text-primary">Публікації</h2>
    
    <div v-if="posts.length === 0 && !loading" class="rounded-2xl border border-border bg-bg-secondary p-8 text-center text-text-secondary">
      Публікації відсутні
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="post in posts"
        :key="post.id"
        class="rounded-2xl border border-border bg-bg-secondary p-4 transition hover:border-accent/60"
      >
        <div class="mb-3 h-40 rounded-xl bg-bg-tertiary flex items-center justify-center text-text-muted">
          <i class="fa-solid fa-image text-3xl"></i>
        </div>
        <h3 class="font-semibold text-text-primary mb-2">{{ post.title }}</h3>
        <div class="flex items-center gap-4 text-xs text-text-secondary">
          <span class="flex items-center gap-1">
            <i class="fa-regular fa-heart text-accent"></i> {{ post.likesCount }}
          </span>
          <span class="flex items-center gap-1">
            <i class="fa-regular fa-comment"></i> {{ post.commentsCount }}
          </span>
        </div>
      </div>
    </div>

    <div v-if="loading" class="py-4 text-center">
      <n-spin size="medium" />
    </div>
  </div>
</template>