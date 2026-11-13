import { ref } from 'vue';
import { PostService, type FeedQueryParams } from '../services/PostService';
import type { Post } from '../types/post';

export type FeedTab = 'popular' | 'latest' | 'following';

export interface FetchFeedOptions {
  tab?: FeedTab;
  species?: string;
  method?: string;
  cursor?: string | null;
}

export function useFeed() {
  const posts = ref<Post[]>([]);
  const loading = ref(false);
  const loadingMore = ref(false);
  const error = ref<string | null>(null);
  const nextCursor = ref<string | null>(null);

  const resetFeed = () => {
    posts.value = [];
    nextCursor.value = null;
    error.value = null;
  };

  const fetchFeed = async (options: FetchFeedOptions = {}, append = false) => {
    if (append) {
      loadingMore.value = true;
    } else {
      loading.value = true;
      error.value = null;
    }

    try {
      const { tab = 'popular', species, method, cursor } = options;

      const params: FeedQueryParams = {};
      if (species?.trim()) params.species = species.trim();
      if (method?.trim()) params.method = method.trim();
      if (cursor) params.cursor = cursor;

      let response;
      if (tab === 'following') {
        params.sort = 'latest';
        response = await PostService.getFollowingFeed(params);
      } else if (tab === 'latest') {
        params.sort = 'latest';
        response = await PostService.getPopularFeed(params);
      } else {
        params.sort = 'popular';
        response = await PostService.getPopularFeed(params);
      }

      const responseData = response.data;
      const rawPosts = responseData.data || (Array.isArray(responseData) ? responseData : []);

      const formattedPosts = rawPosts.map((post: any) => ({
        ...post,
        id: post.id || post._id,
      }));

      if (append) {
        posts.value = [...posts.value, ...formattedPosts];
      } else {
        posts.value = formattedPosts;
      }

      nextCursor.value = responseData.meta?.nextCursor || null;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Помилка завантаження стрічки';
      if (!append) {
        posts.value = [];
      }
    } finally {
      loading.value = false;
      loadingMore.value = false;
    }
  };

  return {
    posts,
    loading,
    loadingMore,
    error,
    nextCursor,
    fetchFeed,
    resetFeed,
  };
}
