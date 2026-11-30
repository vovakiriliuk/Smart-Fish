import {
  BadRequestException,
  ForbiddenException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, PipelineStage, Types } from 'mongoose';
import { Post, PostDocument } from './schemas/post.schema';
import { Location } from './schemas/location.schema';
import { CreatePostDto } from './dto/create-post.dto';
import { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';
import { Like, LikeDocument } from 'src/like/schemas/like.schema';
import { UsersService } from 'src/users/users.service';
import { UserRole } from 'src/users/schemas/user.schema';
import { UpdatePostDto } from './dto/update-post.dto';
import { AggregatedPost } from './interfaces/aggregated-post.interface';
import { CommentsService } from 'src/comments/comments.service';
import {
  AUTHOR_POPULATE,
  DEFAULT_PAGINATION_LIMIT,
} from 'src/common/const/common.const';
import { BookmarksService } from 'src/bookmarks/bookmarks.service';
import { FollowsService } from 'src/follows/follows.service';
import { TagsService } from 'src/tags/tags.service';
import { FeedFilterOptions } from './interfaces/feed-filter-options.interface';
import {
  escapeRegex,
  normalizeTagName,
  normalizeTags,
} from './utils/posts.utils';
import { FeedQueryDto, FeedSort } from './dto/feed-query.dto';
import {
  DEFAULT_SEARCH_PAGE,
  MIN_SEARCH_QUERY_LENGTH,
} from 'src/search/constants/search.constants';
import { PaginatedSearchResult } from 'src/search/interfaces/search-result.interface';

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
    @InjectModel(Like.name) private readonly likeModel: Model<LikeDocument>,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    @Inject(CommentsService)
    private readonly commentsService: CommentsService,
    private readonly bookmarksService: BookmarksService,
    @Inject(FollowsService)
    private readonly followsService: FollowsService,
    @Inject(TagsService)
    private readonly tagsService: TagsService,
  ) {}

  async create(createPostDto: CreatePostDto, userId: string) {
    const createdPost = new this.postModel({
      ...createPostDto,
      tags: createPostDto.tags
        ? (normalizeTags({ value: createPostDto.tags }) as string[])
        : [],
      author: userId,
    });

    const postText = createdPost.text;
    const postImages = createdPost.images;
    if (!postText?.trim() && !postImages?.length) {
      throw new BadRequestException(
        `Post should contain text or at least 1 image`,
      );
    }

    const post = await createdPost.save();
    await Promise.all([
      this.usersService.incrementPostsCount(userId),
      this.tagsService.incrementTags(post.tags),
      post.populate('author', AUTHOR_POPULATE),
    ]);

    return this.formatPost(post, userId, false, false);
  }

  async findOne(id: string, currentUserId?: string) {
    const post = await this.postModel
      .findById(id)
      .populate('author', AUTHOR_POPULATE)
      .exec();

    if (!post) {
      throw new NotFoundException(`Post with this ID not found`);
    }

    return this.postProcessSingle(post, currentUserId);
  }

  async update(id: string, updatePostDto: UpdatePostDto, userId: string) {
    const post = await this.postModel.findById(id).exec();

    if (!post) {
      throw new NotFoundException(`Post with this ID not found`);
    }

    if (post.author.toString() !== userId) {
      throw new ForbiddenException(
        `You do not have permission to edit this post`,
      );
    }

    const previousTags = [...(post.tags ?? [])];
    const tagsUpdated = updatePostDto.tags !== undefined;

    const finalText =
      updatePostDto.text !== undefined ? updatePostDto.text : post.text;
    const finalImages =
      updatePostDto.images !== undefined ? updatePostDto.images : post.images;

    if (!finalText?.trim() && !finalImages?.length) {
      throw new BadRequestException(
        `Post should contain text or at least 1 image`,
      );
    }

    if (updatePostDto.text !== undefined) {
      post.text = updatePostDto.text;
    }

    if (updatePostDto.images !== undefined) {
      post.images = updatePostDto.images;
    }

    if (updatePostDto.video !== undefined) {
      post.video = updatePostDto.video;
    }

    if (updatePostDto.location !== undefined) {
      post.location = updatePostDto.location ?? undefined;
    }

    if (updatePostDto.catchDetails !== undefined) {
      post.catchDetails = updatePostDto.catchDetails;
    }

    if (tagsUpdated) {
      post.tags = normalizeTags({ value: updatePostDto.tags }) as string[];
    }

    post.set('updatedAt', new Date());
    await post.save();
    if (tagsUpdated) {
      await this.tagsService.syncTagsOnUpdate(previousTags, post.tags);
    }
    await post.populate('author', AUTHOR_POPULATE);

    return this.postProcessSingle(post, userId);
  }

  async remove(id: string, user: JwtPayload): Promise<void> {
    const post = await this.postModel.findById(id).exec();

    if (!post) {
      throw new NotFoundException(`Post with this ID not found`);
    }

    if (
      user.sub !== post.author.toString() &&
      (await this.usersService.findById(user.sub))?.role !== UserRole.ADMIN
    ) {
      throw new ForbiddenException(
        'You do not have permission to delete this post',
      );
    }

    await Promise.all([
      this.postModel.findByIdAndDelete(id).exec(),
      this.likeModel.deleteMany({ postId: post._id }).exec(),
      this.usersService.decrementPostsCount(post.author.toString()),
      this.commentsService.deleteByPostId(id),
      this.bookmarksService.deleteByPostId(id),
      this.tagsService.decrementTags(post.tags),
    ]);
  }

  private encodePopularCursor(
    score: number,
    id: Types.ObjectId | string,
  ): string {
    return Buffer.from(`${score}_${String(id)}`).toString('base64url');
  }

  private decodePopularCursor(cursor: string): {
    score: number;
    id: Types.ObjectId;
  } {
    const decode = Buffer.from(cursor, 'base64url').toString('utf-8');
    const parts = decode.split('_');

    if (parts.length !== 2) {
      throw new BadRequestException('Invalid cursor format');
    }

    const [scoreStr, idStr] = parts;

    if (
      !/^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(scoreStr) ||
      !Types.ObjectId.isValid(idStr)
    ) {
      throw new BadRequestException('Invalid cursor format');
    }

    const score = Number(scoreStr);

    if (!Number.isFinite(score)) {
      throw new BadRequestException('Invalid cursor format');
    }

    return {
      score,
      id: new Types.ObjectId(idStr),
    };
  }

  async getPopularFeed(query: FeedQueryDto, currentUserId?: string) {
    const limit = query.limit ?? DEFAULT_PAGINATION_LIMIT;
    const sort = query.sort ?? FeedSort.POPULAR;
    const baseFilter = this.buildBaseFilter({
      species: query.species,
      method: query.method,
    });

    if (sort === FeedSort.LATEST) {
      return this.findPostsByLatest(
        baseFilter,
        limit,
        query.cursor,
        currentUserId,
      );
    }

    return this.findPostsByPopular(
      baseFilter,
      limit,
      query.cursor,
      currentUserId,
    );
  }

  async getUserPosts(
    authorId: string,
    limit: number,
    cursor?: string,
    currentUserId?: string,
  ) {
    const query: Record<string, unknown> = { author: authorId };
    if (cursor) {
      if (!Types.ObjectId.isValid(cursor)) {
        throw new BadRequestException('Invalid cursor format');
      }
      query['_id'] = { $lt: cursor };
    }

    const posts = await this.postModel
      .find(query)
      .sort({ _id: -1 })
      .limit(limit)
      .populate('author', AUTHOR_POPULATE)
      .exec();

    const nextCursor =
      posts.length === limit ? String(posts[posts.length - 1]._id) : null;
    const formattedPosts = await this.postProcessMany(posts, currentUserId);

    return {
      data: formattedPosts,
      meta: {
        limit,
        nextCursor,
      },
    };
  }

  async getTotalLikesByUser(authorId: string): Promise<number> {
    const result = await this.postModel
      .aggregate<{ total: number }>([
        { $match: { author: new Types.ObjectId(authorId) } },
        { $group: { _id: null, total: { $sum: '$likesCount' } } },
      ])
      .exec();

    return result.length > 0 ? result[0].total : 0;
  }

  public formatPost(
    post: PostDocument | AggregatedPost,
    currentUserId?: string,
    likedByMe = false,
    bookmarkedByMe = false,
  ) {
    const postObj =
      'toObject' in post && typeof post.toObject === 'function'
        ? (post.toObject() as unknown as Record<string, unknown>)
        : ({ ...post } as unknown as Record<string, unknown>);

    const author = postObj.author;
    const authorId =
      author && typeof author === 'object' && '_id' in author
        ? String(author._id)
        : String(author);

    const location = postObj.location as Location | undefined;
    if (location?.isHidden === true && authorId !== currentUserId) {
      const safeLocation = { ...location };
      delete safeLocation.lat;
      delete safeLocation.lng;
      delete safeLocation.name;
      postObj.location = safeLocation;
    }

    delete postObj.score;
    delete postObj.hoursAge;

    return {
      ...postObj,
      likedByMe,
      bookmarkedByMe,
    };
  }

  private async postProcessSingle(post: PostDocument, currentUserId?: string) {
    let likedByMe = false;
    let bookmarkedByMe = false;

    if (currentUserId) {
      const [likeExists, bookmarkedIds] = await Promise.all([
        this.likeModel
          .exists({
            userId: new Types.ObjectId(currentUserId),
            postId: post._id,
          })
          .exec(),
        this.bookmarksService.getBookmarkedPostIds(currentUserId, [post._id]),
      ]);

      likedByMe = Boolean(likeExists);
      bookmarkedByMe = bookmarkedIds.length > 0;
    }

    return this.formatPost(post, currentUserId, likedByMe, bookmarkedByMe);
  }

  public async postProcessMany(
    posts: (PostDocument | AggregatedPost)[],
    currentUserId?: string,
  ) {
    if (posts.length === 0) {
      return [];
    }

    let likedSet = new Set<string>();
    let bookmarkedSet = new Set<string>();

    if (currentUserId) {
      const postIds = posts.map((post) => post._id);

      const [userLikes, bookmarkedIds] = await Promise.all([
        this.likeModel
          .find({
            userId: new Types.ObjectId(currentUserId),
            postId: { $in: postIds },
          })
          .select('postId')
          .lean<{ postId: Types.ObjectId }[]>()
          .exec(),
        this.bookmarksService.getBookmarkedPostIds(currentUserId, postIds),
      ]);

      likedSet = new Set(userLikes.map((l) => l.postId.toString()));
      bookmarkedSet = new Set(bookmarkedIds);
    }

    return posts.map((post) =>
      this.formatPost(
        post,
        currentUserId,
        likedSet.has(post._id.toString()),
        bookmarkedSet.has(post._id.toString()),
      ),
    );
  }

  private encodeChronologicalCursor(
    createdAt: Date,
    id: Types.ObjectId | string,
  ): string {
    return Buffer.from(`${createdAt.getTime()}_${String(id)}`).toString(
      'base64url',
    );
  }

  private decodeChronologicalCursor(cursor: string): {
    createdAt: Date;
    id: Types.ObjectId;
  } {
    const decoded = Buffer.from(cursor, 'base64url').toString('utf-8');
    const parts = decoded.split('_');

    if (parts.length !== 2) {
      throw new BadRequestException('Invalid cursor format');
    }

    const [timestampStr, idStr] = parts;

    if (!/^-?\d+$/.test(timestampStr) || !Types.ObjectId.isValid(idStr)) {
      throw new BadRequestException('Invalid cursor format');
    }

    const timestamp = Number(timestampStr);
    const createdAt = new Date(timestamp);

    if (!Number.isFinite(timestamp) || Number.isNaN(createdAt.getTime())) {
      throw new BadRequestException('Invalid cursor format');
    }

    return {
      createdAt,
      id: new Types.ObjectId(idStr),
    };
  }

  async getFollowingFeed(userId: string, query: FeedQueryDto) {
    const limit = query.limit ?? DEFAULT_PAGINATION_LIMIT;
    const followingIds = await this.followsService.getFollowingIds(userId);

    if (followingIds.length === 0) {
      return {
        data: [],
        meta: { limit, nextCursor: null },
      };
    }
    const sort = query.sort ?? FeedSort.LATEST;
    const baseFilter = this.buildBaseFilter({
      authorIds: followingIds,
      species: query.species,
      method: query.method,
    });

    if (sort === FeedSort.POPULAR) {
      return this.findPostsByPopular(baseFilter, limit, query.cursor, userId);
    }

    return this.findPostsByLatest(baseFilter, limit, query.cursor, userId);
  }

  async getPostsByTag(
    tag: string,
    limit: number,
    cursor?: string,
    currentUserId?: string,
  ) {
    const normalizedTag = normalizeTagName(tag);

    if (!normalizedTag) {
      return {
        data: [],
        meta: {
          limit,
          nextCursor: null,
        },
      };
    }

    return this.findPostsByLatest(
      { tags: normalizedTag },
      limit,
      cursor,
      currentUserId,
    );
  }

  async searchPosts(
    q: string,
    page = DEFAULT_SEARCH_PAGE,
    limit = DEFAULT_PAGINATION_LIMIT,
    currentUserId?: string,
  ): Promise<PaginatedSearchResult<Record<string, unknown>>> {
    const trimmed = q.trim();
    if (trimmed.length < MIN_SEARCH_QUERY_LENGTH) {
      return {
        data: [],
        meta: { total: 0, page, limit, totalPages: 0, hasMore: false },
      };
    }

    const skip = (page - 1) * limit;
    const textFilter = { $text: { $search: trimmed } };

    let [posts, total] = await Promise.all([
      this.postModel
        .find(textFilter, { score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' }, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('author', AUTHOR_POPULATE)
        .exec(),
      this.postModel.countDocuments(textFilter).exec(),
    ]);

    if (total === 0) {
      const cleanTerm = trimmed.replace(/^#+/, '').trim();
      if (cleanTerm.length >= MIN_SEARCH_QUERY_LENGTH) {
        const regex = new RegExp(escapeRegex(cleanTerm), 'i');
        const regexFilter = {
          $or: [
            { text: regex },
            { tags: regex },
            { 'catchDetails.species': regex },
          ],
        };

        [posts, total] = await Promise.all([
          this.postModel
            .find(regexFilter)
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .populate('author', AUTHOR_POPULATE)
            .exec(),
          this.postModel.countDocuments(regexFilter).exec(),
        ]);
      }
    }

    const formattedPosts = await this.postProcessMany(posts, currentUserId);
    const totalPages = total > 0 ? Math.ceil(total / limit) : 0;

    return {
      data: formattedPosts,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasMore: page < totalPages,
      },
    };
  }

  private buildBaseFilter({
    authorIds,
    tag,
    species,
    method,
  }: FeedFilterOptions): Record<string, unknown> {
    const filter: Record<string, unknown> = {};

    if (authorIds) {
      filter.author = { $in: authorIds };
    }

    if (tag) {
      filter.tags = tag;
    }

    if (species) {
      filter['catchDetails.species'] = new RegExp(
        `^${escapeRegex(species)}$`,
        'i',
      );
    }

    if (method) {
      filter['catchDetails.method'] = new RegExp(
        `^${escapeRegex(method)}$`,
        'i',
      );
    }

    return filter;
  }

  private async findPostsByPopular(
    baseFilter: Record<string, unknown>,
    limit: number,
    cursor?: string,
    currentUserId?: string,
  ) {
    const bucketMs = 5 * 60 * 1000;
    const now = new Date(Math.floor(Date.now() / bucketMs) * bucketMs);

    const cursorData = cursor ? this.decodePopularCursor(cursor) : null;

    const pipeline: PipelineStage[] = [];

    if (Object.keys(baseFilter).length > 0) {
      pipeline.push({ $match: baseFilter });
    }

    pipeline.push(
      {
        $addFields: {
          hoursAge: {
            $max: [
              0,
              {
                $divide: [{ $subtract: [now, '$createdAt'] }, 1000 * 60 * 60],
              },
            ],
          },
        },
      },
      {
        $addFields: {
          score: {
            $round: [
              {
                $divide: [
                  {
                    $add: ['$likesCount', { $multiply: ['$commentsCount', 2] }],
                  },
                  { $pow: [{ $add: ['$hoursAge', 2] }, 1.5] },
                ],
              },
              8,
            ],
          },
        },
      },
    );

    if (cursorData) {
      pipeline.push({
        $match: {
          _id: { $ne: cursorData.id },
          $or: [
            { score: { $lt: cursorData.score } },
            {
              score: cursorData.score,
              _id: { $lt: cursorData.id },
            },
          ],
        },
      });
    }

    pipeline.push({ $sort: { score: -1, _id: -1 } }, { $limit: limit });

    const posts = await this.postModel
      .aggregate<AggregatedPost>(pipeline)
      .exec();

    await this.postModel.populate(posts, {
      path: 'author',
      select: AUTHOR_POPULATE,
    });

    const lastPost = posts.length > 0 ? posts[posts.length - 1] : null;
    const nextCursor =
      lastPost && posts.length === limit
        ? this.encodePopularCursor(lastPost.score, lastPost._id)
        : null;

    const formattedPosts = await this.postProcessMany(posts, currentUserId);

    return {
      data: formattedPosts,
      meta: {
        limit,
        nextCursor,
      },
    };
  }

  private async findPostsByLatest(
    baseFilter: Record<string, unknown>,
    limit: number,
    cursor?: string,
    currentUserId?: string,
  ) {
    const cursorData = cursor ? this.decodeChronologicalCursor(cursor) : null;

    const query: Record<string, unknown> = { ...baseFilter };

    if (cursorData) {
      query.$or = [
        { createdAt: { $lt: cursorData.createdAt } },
        { createdAt: cursorData.createdAt, _id: { $lt: cursorData.id } },
      ];
    }

    const posts = await this.postModel
      .find(query)
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit + 1)
      .populate('author', AUTHOR_POPULATE)
      .exec();

    const hasNextPage = posts.length > limit;
    if (hasNextPage) {
      posts.pop();
    }

    const lastPost = posts.length > 0 ? posts[posts.length - 1] : null;
    const nextCursor =
      hasNextPage && lastPost
        ? this.encodeChronologicalCursor(lastPost.createdAt, lastPost._id)
        : null;

    const formattedPosts = await this.postProcessMany(posts, currentUserId);

    return {
      data: formattedPosts,
      meta: {
        limit,
        nextCursor,
      },
    };
  }
}
