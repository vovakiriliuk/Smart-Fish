import { AxiosService } from './AxiosService'
import type { PopularTag, TagFeedResponse } from '../types/interfaces/tag.interface'

export const TagService = {
  getPostsByTag(tag: string, cursor?: string | null) {
    return AxiosService.get<TagFeedResponse>(`/posts/tags/${encodeURIComponent(tag)}`, {
      params: cursor ? { cursor } : undefined,
    })
  },

  getPopularTags() {
    return AxiosService.get<{ data: PopularTag[] } | PopularTag[]>('/tags/popular')
  },

  searchTags(q: string) {
    return AxiosService.get<{ data: string[] } | string[]>('/tags/search', {
      params: { q },
    })
  },
}
