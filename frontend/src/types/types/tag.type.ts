import type { Post } from '../post';

export interface PopularTag {
  name: string;
  postsCount: number;
}

export interface TagFeedResponse {
  posts: Post[];
  totalCount: number;
  nextCursor: string | null;
}