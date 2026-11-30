import { SearchType } from '../enums/search-type.enum';

export interface SearchPaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PaginatedSearchResult<T> {
  data: T[];
  meta: SearchPaginationMeta;
}

export interface GlobalSearchMeta {
  page: number;
  limit: number;
  totalResults: number;
  totalPages: number;
  hasMore: boolean;
}

export interface GlobalSearchResult<
  TPost = unknown,
  TUser = unknown,
  TTag = unknown,
> {
  query: string;
  type: SearchType;
  posts: PaginatedSearchResult<TPost>;
  users: PaginatedSearchResult<TUser>;
  tags: PaginatedSearchResult<TTag>;
  meta: GlobalSearchMeta;
}
