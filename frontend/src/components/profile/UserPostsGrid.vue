<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { NSpin } from 'naive-ui';
import type { Post } from '../../types/post'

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
      {
        id: String(posts.value.length + 1),
        title: 'Ранковий вилов щуки',
        description: 'Чудовий вихід на річку о 6 ранку.',
        images: [],
        tags: ['щука', 'спінінг'],
        isLocationHidden: false,
        createdAt: new Date().toISOString()
      },
      {
        id: String(posts.value.length + 2),
        title: 'Чудове місце на річці',
        description: 'Вдалося спіймати декілька великих окунів.',
        images: [],
        tags: ['окунь', 'фідер'],
        isLocationHidden: true,
        createdAt: new Date().toISOString()
      }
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
        <div class="mb-3 h-40 rounded-xl bg-bg-tertiary flex items-center justify-center text-text-muted overflow-hidden">
          <img
            v-if="post.images && post.images.length > 0"
            :src="post.images[0]"
            :alt="post.title"
            class="h-full w-full object-cover"
          />
          <i v-else class="fa-solid fa-image text-3xl"></i>
        </div>

        <h3 class="font-semibold text-text-primary mb-1 line-clamp-1">{{ post.title }}</h3>
        
        <p v-if="post.description" class="text-xs text-text-secondary mb-3 line-clamp-2">
          {{ post.description }}
        </p>

        <div class="flex flex-wrap gap-1 mb-3" v-if="post.tags && post.tags.length > 0">
          <span
            v-for="tag in post.tags"
            :key="tag"
            class="text-[10px] px-2 py-0.5 rounded-full bg-bg-tertiary text-accent"
          >
            #{{ tag }}
          </span>
        </div>

        <div class="flex items-center justify-between text-xs text-text-secondary pt-2 border-t border-border/40">
          <span v-if="post.fishType" class="font-medium text-text-primary">
            {{ post.fishType }} <span v-if="post.weight">({{ post.weight }} кг)</span>
          </span>
          <span v-else class="text-[11px] text-text-muted">
            {{ new Date(post.createdAt).toLocaleDateString() }}
          </span>
        </div>
      </div>
    </div>

    <div v-if="loading" class="py-4 text-center">
      <n-spin size="medium" />
    </div>
  </div>
</template>