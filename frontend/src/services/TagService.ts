import { AxiosService } from './AxiosService';
import type { PopularTag, TagFeedResponse } from '../types/types/tag.type';

export const TagService = {
  getPostsByTag(tag: string, cursor?: string | null) {
    return AxiosService.get<TagFeedResponse>(`/posts/tags/${encodeURIComponent(tag)}`, {
      params: cursor ? { cursor } : undefined,
    });
  },

  getPopularTags() {
    return AxiosService.get<PopularTag[]>('/tags/popular');
  },

  searchTags(q: string) {
    return AxiosService.get<string[]>('/tags/search', {
      params: { q },
    });
  },
};