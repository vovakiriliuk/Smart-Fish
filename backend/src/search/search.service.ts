import { Injectable } from '@nestjs/common';
import { PostsService } from 'src/posts/posts.service';
import { UsersService } from 'src/users/users.service';
import { TagsService } from 'src/tags/tags.service';
import { DEFAULT_PAGINATION_LIMIT } from 'src/common/const/common.const';
import { DEFAULT_SEARCH_PAGE } from './constants/search.constants';
import { GlobalSearchQueryDto } from './dto/search-query.dto';
import { SearchType } from './enums/search-type.enum';
import {
  GlobalSearchResult,
  PaginatedSearchResult,
} from './interfaces/search-result.interface';

@Injectable()
export class SearchService {
  constructor(
    private readonly postsService: PostsService,
    private readonly usersService: UsersService,
    private readonly tagsService: TagsService,
  ) {}

  async search(
    queryDto: GlobalSearchQueryDto,
    currentUserId?: string,
  ): Promise<GlobalSearchResult> {
    const q = queryDto.q.trim();
    const type = queryDto.type ?? SearchType.ALL;
    const page = queryDto.page ?? DEFAULT_SEARCH_PAGE;
    const limit = queryDto.limit ?? DEFAULT_PAGINATION_LIMIT;

    const emptyResult: PaginatedSearchResult<never> = {
      data: [],
      meta: {
        total: 0,
        page,
        limit,
        totalPages: 0,
        hasMore: false,
      },
    };

    const shouldSearchPosts =
      type === SearchType.ALL || type === SearchType.POSTS;
    const shouldSearchUsers =
      type === SearchType.ALL || type === SearchType.USERS;
    const shouldSearchTags =
      type === SearchType.ALL || type === SearchType.TAGS;

    const [posts, users, tags] = await Promise.all([
      shouldSearchPosts
        ? this.postsService.searchPosts(q, page, limit, currentUserId)
        : Promise.resolve(emptyResult),
      shouldSearchUsers
        ? this.usersService.searchUsers(q, page, limit, currentUserId)
        : Promise.resolve(emptyResult),
      shouldSearchTags
        ? this.tagsService.searchTagsPaginated(q, page, limit)
        : Promise.resolve(emptyResult),
    ]);

    const totalResults = posts.meta.total + users.meta.total + tags.meta.total;
    const totalPages = Math.max(
      posts.meta.totalPages,
      users.meta.totalPages,
      tags.meta.totalPages,
    );
    const hasMore =
      posts.meta.hasMore || users.meta.hasMore || tags.meta.hasMore;

    return {
      query: q,
      type,
      posts,
      users,
      tags,
      meta: {
        page,
        limit,
        totalResults,
        totalPages,
        hasMore,
      },
    };
  }
}
