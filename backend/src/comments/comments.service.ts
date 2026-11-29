import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comment.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Post, PostDocument } from 'src/posts/schemas/post.schema';
import { Comment, CommentDocument } from './schemas/comment.schema';
import {
  MAX_COMMENT_DEPTH,
  DEFAULT_COMMENTS_CACHE_TTL,
  MAX_COMMENT_LENGTH,
} from './constants/comments.constants';
import { RedisService } from 'src/redis/redis.service';
import {
  CachedCommentNode,
  CommentTreeNode,
} from './interfaces/comment-tree.interface';
import { getPostCommentsCacheKey } from './utils/cache-key.utils';
import { ConfigService } from '@nestjs/config';
import {
  CommentLike,
  CommentLikeDocument,
} from './schemas/comment-like.schema';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';
import { UsersService } from 'src/users/users.service';
import { UserRole } from 'src/users/schemas/user.schema';
import { AUTHOR_POPULATE } from 'src/common/const/common.const';
import { NotificationsService } from 'src/notifications/notifications.service';
import { NotificationType } from 'src/notifications/schemas/notification.schema';

@Injectable()
export class CommentsService {
  private readonly commentsCacheTtl: number;

  constructor(
    @InjectModel(Comment.name)
    private readonly commentModel: Model<CommentDocument>,
    @InjectModel(CommentLike.name)
    private readonly commentLikeModel: Model<CommentLikeDocument>,
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    private readonly notifications: NotificationsService,
  ) {
    this.commentsCacheTtl = this.configService.get<number>(
      'COMMENTS_CACHE_TTL',
      DEFAULT_COMMENTS_CACHE_TTL,
    );
  }

  async create(
    postId: string,
    createCommentDto: CreateCommentDto,
    userId: string,
  ) {
    const text = this.validateText(createCommentDto.text);

    const post = await this.postModel.exists({
      _id: new Types.ObjectId(postId),
    });

    if (!post) {
      throw new NotFoundException('Post with this ID not found');
    }

    let depth = 0;
    let parentId: Types.ObjectId | null = null;

    if (createCommentDto.parentId) {
      const parent = await this.commentModel
        .findById(createCommentDto.parentId)
        .exec();

      if (!parent) {
        throw new NotFoundException('Parent comment with this ID not found');
      }

      if (parent.post.toString() !== postId) {
        throw new BadRequestException('Parent comment belongs to another post');
      }

      if (parent.depth >= MAX_COMMENT_DEPTH) {
        throw new BadRequestException('Maximum comment depth exceeded');
      }

      depth = parent.depth + 1;
      parentId = parent._id;
    }

    const createdComment = new this.commentModel({
      post: new Types.ObjectId(postId),
      author: new Types.ObjectId(userId),
      parentId,
      text,
      depth,
      likesCount: 0,
    });

    const savedComment = await createdComment.save();

    await Promise.all([
      this.postModel.updateOne(
        { _id: new Types.ObjectId(postId) },
        { $inc: { commentsCount: 1 } },
      ),
      savedComment.populate('author', AUTHOR_POPULATE),
      this.redisService.del(getPostCommentsCacheKey(postId)),
    ]);

    const comment = savedComment.toObject();

    const postAuthor = await this.postModel
      .findById(postId)
      .select('author')
      .lean()
      .exec();
    if (postAuthor)
      await this.notifications.create({
        recipient: postAuthor.author,
        sender: userId,
        type: NotificationType.COMMENT,
        post: postId,
        comment: savedComment._id,
        message: createCommentDto.parentId
          ? 'На ваш коментар відповіли'
          : 'Ваш пост прокоментували',
      });
    if (createCommentDto.parentId) {
      const parent = await this.commentModel
        .findById(createCommentDto.parentId)
        .select('author')
        .lean()
        .exec();
      if (parent)
        await this.notifications.create({
          recipient: parent.author,
          sender: userId,
          type: NotificationType.COMMENT,
          post: postId,
          comment: savedComment._id,
          message: 'На ваш коментар відповіли',
        });
    }

    return { ...comment, likedByMe: false, replies: [] };
  }

  async getPostComments(
    postId: string,
    currentUserId?: string,
  ): Promise<CommentTreeNode[]> {
    const cacheKey = getPostCommentsCacheKey(postId);

    let tree = await this.redisService.getJson<CachedCommentNode[]>(cacheKey);

    if (!tree) {
      const post = await this.postModel.exists({
        _id: new Types.ObjectId(postId),
      });

      if (!post) {
        throw new NotFoundException('Post with this ID not found');
      }

      const comments = await this.commentModel
        .find({ post: new Types.ObjectId(postId) })
        .sort({ createdAt: 1 })
        .populate('author', AUTHOR_POPULATE)
        .lean()
        .exec();

      tree = this.buildTree(comments as unknown as CachedCommentNode[]);

      await this.redisService.setJson(cacheKey, tree, this.commentsCacheTtl);
    }

    return this.overlayLikes(tree, currentUserId);
  }

  async update(id: string, updateCommentDto: UpdateCommentDto, userId: string) {
    const text = this.validateText(updateCommentDto.text);

    const comment = await this.commentModel.findById(id).exec();

    if (!comment) {
      throw new NotFoundException('Comment with this ID not found');
    }

    if (comment.author.toString() !== userId) {
      throw new ForbiddenException(
        'You do not have permission to edit this comment',
      );
    }

    comment.text = text;
    await comment.save();
    await comment.populate('author', AUTHOR_POPULATE);

    await this.redisService.del(
      getPostCommentsCacheKey(comment.post.toString()),
    );

    const likeExists = await this.commentLikeModel
      .exists({
        userId: new Types.ObjectId(userId),
        commentId: comment._id,
      })
      .exec();

    const likedByMe = Boolean(likeExists);

    const commentObj = comment.toObject();

    return { ...commentObj, likedByMe };
  }

  async remove(id: string, user: JwtPayload): Promise<void> {
    const comment = await this.commentModel.findById(id).exec();

    if (!comment) {
      throw new NotFoundException('Comment with this ID not found');
    }

    if (
      user.sub !== comment.author.toString() &&
      (await this.usersService.findById(user.sub))?.role !== UserRole.ADMIN
    ) {
      throw new ForbiddenException(
        'You do not have permission to delete this comment',
      );
    }

    const idsToDelete: Types.ObjectId[] = [comment._id];
    let currentLevel: Types.ObjectId[] = [comment._id];
    let currentDepth = comment.depth;

    while (currentLevel.length > 0 && currentDepth < MAX_COMMENT_DEPTH) {
      const children = await this.commentModel
        .find({ parentId: { $in: currentLevel } })
        .select('_id')
        .lean()
        .exec();

      currentLevel = children.map((c) => c._id);
      idsToDelete.push(...currentLevel);
      currentDepth++;
    }

    const [deleteResult] = await Promise.all([
      this.commentModel.deleteMany({ _id: { $in: idsToDelete } }).exec(),
      this.commentLikeModel
        .deleteMany({ commentId: { $in: idsToDelete } })
        .exec(),
    ]);

    if (deleteResult.deletedCount > 0) {
      await this.postModel.updateOne(
        { _id: comment.post },
        { $inc: { commentsCount: -deleteResult.deletedCount } },
      );
    }

    await this.redisService.del(
      getPostCommentsCacheKey(comment.post.toString()),
    );
  }

  async like(commentId: string, userId: string) {
    const comment = await this.commentModel.findById(commentId).exec();

    if (!comment) {
      throw new NotFoundException('Comment with this ID not found');
    }

    let isNewLike = false;

    try {
      await this.commentLikeModel.create({
        userId: new Types.ObjectId(userId),
        commentId: comment._id,
      });
      isNewLike = true;
    } catch (e: unknown) {
      if ((e as { code?: number }).code === 11000) {
        isNewLike = false;
      } else {
        throw e;
      }
    }

    let likesCount = comment.likesCount;

    if (isNewLike) {
      const updated = await this.commentModel
        .findByIdAndUpdate(
          commentId,
          { $inc: { likesCount: 1 } },
          { returnDocument: 'after' },
        )
        .select('likesCount')
        .exec();

      likesCount = updated?.likesCount ?? likesCount + 1;

      await this.redisService.del(
        getPostCommentsCacheKey(comment.post.toString()),
      );
    }

    return {
      commentId,
      likesCount,
      likedByMe: true,
    };
  }

  async unlike(commentId: string, userId: string) {
    const comment = await this.commentModel.findById(commentId).exec();

    if (!comment) {
      throw new NotFoundException('Comment with this ID not found');
    }

    const deletedLike = await this.commentLikeModel
      .findOneAndDelete({
        userId: new Types.ObjectId(userId),
        commentId: comment._id,
      })
      .exec();

    let likesCount = comment.likesCount;

    if (deletedLike) {
      const updated = await this.commentModel
        .findOneAndUpdate(
          { _id: comment._id, likesCount: { $gt: 0 } },
          { $inc: { likesCount: -1 } },
          { returnDocument: 'after' },
        )
        .select('likesCount')
        .exec();

      likesCount = updated?.likesCount ?? Math.max(0, likesCount - 1);

      await this.redisService.del(
        getPostCommentsCacheKey(comment.post.toString()),
      );
    }

    return {
      commentId,
      likesCount,
      likedByMe: false,
    };
  }

  async deleteByPostId(postId: string): Promise<void> {
    const postObjectId = new Types.ObjectId(postId);

    const comments = await this.commentModel
      .find({ post: postObjectId })
      .select('_id')
      .lean()
      .exec();

    if (comments.length > 0) {
      const commentsIds = comments.map((c) => c._id);

      await Promise.all([
        this.commentModel.deleteMany({ post: postObjectId }).exec(),
        this.commentLikeModel
          .deleteMany({ commentId: { $in: commentsIds } })
          .exec(),
      ]);
    }

    await this.redisService.del(getPostCommentsCacheKey(postId));
  }

  private buildTree(comments: CachedCommentNode[]): CachedCommentNode[] {
    const map = new Map<string, CachedCommentNode>();
    const roots: CachedCommentNode[] = [];

    for (const comment of comments) {
      map.set(comment._id.toString(), { ...comment, replies: [] });
    }

    for (const comment of comments) {
      const node = map.get(comment._id.toString())!;
      if (comment.parentId) {
        const parent = map.get(comment.parentId.toString());
        if (parent) {
          parent.replies.push(node);
          continue;
        }
      }
      roots.push(node);
    }

    return roots;
  }

  private async overlayLikes(
    tree: CachedCommentNode[],
    userId?: string,
  ): Promise<CommentTreeNode[]> {
    let likedSet = new Set<string>();

    if (userId && tree.length > 0) {
      const allCommentsIds = this.collectAllCommentIds(tree);

      const userLikes = await this.commentLikeModel
        .find({
          userId: new Types.ObjectId(userId),
          commentId: {
            $in: allCommentsIds.map((id) => new Types.ObjectId(id)),
          },
        })
        .select('commentId')
        .lean()
        .exec();

      likedSet = new Set(userLikes.map((l) => l.commentId.toString()));
    }

    const enrichNode = (node: CachedCommentNode): CommentTreeNode => ({
      ...node,
      likedByMe: likedSet.has(node._id.toString()),
      replies: node.replies.map(enrichNode),
    });

    return tree.map(enrichNode);
  }

  private collectAllCommentIds(tree: CachedCommentNode[]): string[] {
    const ids: string[] = [];
    const stack = [...tree];

    while (stack.length > 0) {
      const node = stack.pop()!;
      ids.push(node._id.toString());
      if (node.replies?.length) {
        stack.push(...node.replies);
      }
    }

    return ids;
  }

  private validateText(rawText?: string): string {
    const text = rawText?.trim();

    if (!text) {
      throw new BadRequestException('Comment text cannot be empty');
    }
    if (text.length > MAX_COMMENT_LENGTH) {
      throw new BadRequestException(
        'Comment text cannot exceed 1000 characters',
      );
    }

    return text;
  }
}
