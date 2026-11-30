import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import 'reflect-metadata';
import { Test, TestingModule } from '@nestjs/testing';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { GlobalSearchQueryDto } from './dto/search-query.dto';
import { SearchType } from './enums/search-type.enum';
import type { SearchService as SearchServiceType } from './search.service';

class MockPostsService {}
class MockUsersService {}
class MockTagsService {}

jest.unstable_mockModule('src/posts/posts.service', () => ({
  PostsService: MockPostsService,
}));

jest.unstable_mockModule('src/users/users.service', () => ({
  UsersService: MockUsersService,
}));

jest.unstable_mockModule('src/tags/tags.service', () => ({
  TagsService: MockTagsService,
}));

describe('SearchService', () => {
  let service: SearchServiceType;

  const mockPostsService = {
    searchPosts: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
  };

  const mockUsersService = {
    searchUsers: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
  };

  const mockTagsService = {
    searchTagsPaginated: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const { SearchService } = (await import('./search.service')) as {
      SearchService: new (...args: unknown[]) => SearchServiceType;
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SearchService,
        { provide: MockPostsService, useValue: mockPostsService },
        { provide: MockUsersService, useValue: mockUsersService },
        { provide: MockTagsService, useValue: mockTagsService },
      ],
    }).compile();

    service = module.get<SearchServiceType>(SearchService);
  });

  it('should search across posts, users, and tags when type is all', async () => {
    mockPostsService.searchPosts.mockResolvedValue({
      data: [{ _id: 'p1', text: 'Щука на спінінг' }],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1, hasMore: false },
    });
    mockUsersService.searchUsers.mockResolvedValue({
      data: [{ _id: 'u1', username: 'angler', displayName: 'Рибалка' }],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1, hasMore: false },
    });
    mockTagsService.searchTagsPaginated.mockResolvedValue({
      data: [{ name: 'щука', postsCount: 5 }],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1, hasMore: false },
    });

    const result = await service.search(
      { q: 'щука', type: SearchType.ALL, page: 1, limit: 10 },
      'user-123',
    );

    expect(mockPostsService.searchPosts).toHaveBeenCalledWith(
      'щука',
      1,
      10,
      'user-123',
    );
    expect(mockUsersService.searchUsers).toHaveBeenCalledWith(
      'щука',
      1,
      10,
      'user-123',
    );
    expect(mockTagsService.searchTagsPaginated).toHaveBeenCalledWith(
      'щука',
      1,
      10,
    );
    expect(result.meta.totalResults).toBe(3);
    expect(result.posts.data).toHaveLength(1);
    expect(result.users.data).toHaveLength(1);
    expect(result.tags.data).toHaveLength(1);
  });

  it('should search only users when type is users', async () => {
    mockUsersService.searchUsers.mockResolvedValue({
      data: [{ _id: 'u1', username: 'pike_hunter', displayName: 'Мисливець' }],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1, hasMore: false },
    });

    const result = await service.search({
      q: 'pike',
      type: SearchType.USERS,
      page: 1,
      limit: 20,
    });

    expect(mockUsersService.searchUsers).toHaveBeenCalledWith(
      'pike',
      1,
      20,
      undefined,
    );
    expect(mockPostsService.searchPosts).not.toHaveBeenCalled();
    expect(mockTagsService.searchTagsPaginated).not.toHaveBeenCalled();
    expect(result.posts.data).toEqual([]);
    expect(result.tags.data).toEqual([]);
    expect(result.users.data).toHaveLength(1);
  });

  describe('GlobalSearchQueryDto validation', () => {
    it('rejects queries shorter than 2 characters after trimming', async () => {
      const dto = plainToInstance(GlobalSearchQueryDto, {
        q: ' a ',
        type: 'all',
      });
      const errors = await validate(dto);
      expect(errors.some((e) => e.property === 'q')).toBe(true);
    });

    it('accepts valid query, type, page, and limit', async () => {
      const dto = plainToInstance(GlobalSearchQueryDto, {
        q: '  щука ',
        type: 'posts',
        page: '2',
        limit: '15',
      });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.q).toBe('щука');
      expect(dto.page).toBe(2);
      expect(dto.limit).toBe(15);
    });
  });
});
