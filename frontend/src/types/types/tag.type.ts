import type { Post } from '../post';

export interface PopularTag {
  name: string;
  postsCount: number;
}

export interface TagFeedResponse {
  posts?: Post[];
  data?: Post[];
  totalCount?: number;
  nextCursor?: string | null;
  meta?: {
    limit?: number;
    nextCursor?: string | null;
    totalCount?: number;
  };
}
