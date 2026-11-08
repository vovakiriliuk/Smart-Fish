import {
  Injectable,
  Inject,
  forwardRef,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Bookmark } from './schemas/bookmark.schema';
import { PostsService } from '../posts/posts.service';
import { AUTHOR_POPULATE } from '../common/const/common.const';

@Injectable()
export class BookmarksService {
  constructor(
    @InjectModel(Bookmark.name) private bookmarkModel: Model<Bookmark>,
    @Inject(forwardRef(() => PostsService))
    private readonly postsService: PostsService,
  ) {}

  async addBookmark(
    userId: string | Types.ObjectId,
    postId: string | Types.ObjectId,
  ) {
    const existing = await this.bookmarkModel.findOne({ userId, postId });
    if (!existing) {
      await this.bookmarkModel.create({ userId, postId });
    }
    return { success: true };
  }

  async removeBookmark(
    userId: string | Types.ObjectId,
    postId: string | Types.ObjectId,
  ) {
    await this.bookmarkModel.deleteOne({ userId, postId });
    return { success: true };
  }

  async getBookmarkedPostIds(
    userId: string | Types.ObjectId,
    postIds: Types.ObjectId[],
  ): Promise<string[]> {
    const bookmarks = await this.bookmarkModel
      .find({
        userId,
        postId: { $in: postIds },
      })
      .select('postId')
      .exec();

    return bookmarks.map((b) => b.postId.toString());
  }

  async deleteByPostId(postId: string | Types.ObjectId) {
    await this.bookmarkModel.deleteMany({ postId });
  }

  async getUserBookmarks(
    userId: string | Types.ObjectId,
    limit: number = 10,
    cursor?: string,
  ) {
    const query: Record<string, unknown> = { userId };

    if (cursor) {
      if (!Types.ObjectId.isValid(cursor)) {
        throw new BadRequestException('Invalid cursor format');
      }

      query._id = { $lt: new Types.ObjectId(cursor) };
    }

    const bookmarks = await this.bookmarkModel
      .find(query)
      .sort({ _id: -1 })
      .limit(limit + 1)
      .populate<{
        postId: Parameters<PostsService['postProcessMany']>[0][number];
      }>({
        path: 'postId',
        populate: { path: 'author', select: AUTHOR_POPULATE },
      })
      .exec();

    const hasNextPage = bookmarks.length > limit;
    if (hasNextPage) {
      bookmarks.pop();
    }

    const nextCursor = hasNextPage
      ? bookmarks[bookmarks.length - 1]._id.toString()
      : null;

    const rawPosts = bookmarks.map((b) => b.postId).filter((p) => p != null);

    const formattedPosts = await this.postsService.postProcessMany(
      rawPosts,
      userId.toString(),
    );

    return {
      data: formattedPosts,
      meta: {
        limit,
        nextCursor,
      },
    };
  }
}
