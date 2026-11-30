import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Document, Model, Types } from 'mongoose';
import { User, UserDocument, UserRole } from '../users/schemas/user.schema';
import { Post, PostDocument } from '../posts/schemas/post.schema';
import { Comment, CommentDocument } from '../comments/schemas/comment.schema';
import { Like, LikeDocument } from '../like/schemas/like.schema';
import { Follow, FollowDocument } from '../follows/schemas/follow.schema';
import { Bookmark } from '../bookmarks/schemas/bookmark.schema';
import {
  Notification,
  NotificationDocument,
} from '../notifications/schemas/notification.schema';
import {
  CommentLike,
  CommentLikeDocument,
} from '../comments/schemas/comment-like.schema';
import { Tag, TagDocument } from '../tags/schemas/tags.schema';
import { RedisService } from '../redis/redis.service';
import { getPostCommentsCacheKey } from '../comments/utils/cache-key.utils';
import { MAX_COMMENT_DEPTH } from '../comments/constants/comments.constants';
import { escapeRegex } from '../posts/utils/posts.utils';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
    @InjectModel(Comment.name)
    private readonly commentModel: Model<CommentDocument>,
    @InjectModel(Like.name) private readonly likeModel: Model<LikeDocument>,
    @InjectModel(Follow.name)
    private readonly followModel: Model<FollowDocument>,
    @InjectModel(Bookmark.name)
    private readonly bookmarkModel: Model<Bookmark & Document>,
    @InjectModel(Notification.name)
    private readonly notificationModel: Model<NotificationDocument>,
    @InjectModel(CommentLike.name)
    private readonly commentLikeModel: Model<CommentLikeDocument>,
    @InjectModel(Tag.name) private readonly tagModel: Model<TagDocument>,
    private readonly redisService: RedisService,
  ) {}

  async assertAdmin(userId: string): Promise<void> {
    const user = await this.userModel
      .findById(userId)
      .select('role isActive')
      .lean()
      .exec();
    if (!user || !user.isActive || user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Admin access required');
    }
  }

  async getStats() {
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);

    const [
      totalUsers,
      activeUsers,
      bannedUsers,
      totalPosts,
      totalComments,
      totalLikes,
      recentUsers,
      recentPosts,
      recentComments,
      recentLikes,
    ] = await Promise.all([
      this.userModel.countDocuments().exec(),
      this.userModel.countDocuments({ isActive: true }).exec(),
      this.userModel.countDocuments({ isActive: false }).exec(),
      this.postModel.countDocuments().exec(),
      this.commentModel.countDocuments().exec(),
      this.likeModel.countDocuments().exec(),
      this.userModel
        .countDocuments({ createdAt: { $gte: sevenDaysAgo } })
        .exec(),
      this.postModel
        .countDocuments({ createdAt: { $gte: sevenDaysAgo } })
        .exec(),
      this.commentModel
        .countDocuments({ createdAt: { $gte: sevenDaysAgo } })
        .exec(),
      this.likeModel
        .countDocuments({ createdAt: { $gte: sevenDaysAgo } })
        .exec(),
    ]);

    return {
      totalUsers,
      users: totalUsers,
      activeUsers,
      bannedUsers,
      totalPosts,
      posts: totalPosts,
      totalComments,
      comments: totalComments,
      totalLikes,
      recent7d: {
        users: recentUsers,
        posts: recentPosts,
        comments: recentComments,
        likes: recentLikes,
      },
    };
  }

  async listUsers(query: {
    search?: string;
    status?: string;
    role?: UserRole;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const filter: Record<string, unknown> = {};

    if (query.search?.trim()) {
      const search = escapeRegex(query.search.trim());
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { displayName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (query.status === 'active') filter.isActive = true;
    if (query.status === 'banned') filter.isActive = false;
    if (query.role && Object.values(UserRole).includes(query.role)) {
      filter.role = query.role;
    }

    const [items, total] = await Promise.all([
      this.userModel
        .find(filter)
        .select('-passwordHash -hashedRefreshToken')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.userModel.countDocuments(filter).exec(),
    ]);

    return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
  }

  async setBan(id: string, banned: boolean | undefined, actorId: string) {
    const target = await this.userModel
      .findById(id)
      .select('role isActive')
      .exec();
    if (!target) throw new NotFoundException('User not found');
    if (id === actorId || target.role === UserRole.ADMIN) {
      throw new ForbiddenException('This user cannot be banned');
    }

    const shouldBan = banned ?? target.isActive;
    return this.userModel
      .findByIdAndUpdate(
        id,
        {
          isActive: !shouldBan,
          ...(shouldBan ? { hashedRefreshToken: null } : {}),
        },
        { returnDocument: 'after' },
      )
      .select('-passwordHash -hashedRefreshToken')
      .lean()
      .exec();
  }

  async deleteUser(id: string, actorId: string) {
    const target = await this.userModel.findById(id).select('role').exec();
    if (!target) throw new NotFoundException('User not found');
    if (id === actorId || target.role === UserRole.ADMIN) {
      throw new ForbiddenException('This user cannot be deleted');
    }

    const userObjectId = new Types.ObjectId(id);

    const [posts, userFollows, userLikes, userAuthoredComments] =
      await Promise.all([
        this.postModel
          .find({ author: userObjectId })
          .select('_id tags')
          .lean()
          .exec(),
        this.followModel
          .find({
            $or: [{ follower: userObjectId }, { following: userObjectId }],
          })
          .select('follower following')
          .lean()
          .exec(),
        this.likeModel
          .find({ userId: userObjectId })
          .select('postId')
          .lean()
          .exec(),
        this.commentModel
          .find({ author: userObjectId })
          .select('_id post')
          .lean()
          .exec(),
      ]);

    const postIds = posts.map((post) => post._id);
    const postIdSet = new Set(postIds.map((pid) => pid.toString()));

    const deletedTagCounts = posts
      .flatMap((post) => [...new Set(post.tags ?? [])])
      .reduce<Record<string, number>>((counts, tag) => {
        counts[tag] = (counts[tag] ?? 0) + 1;
        return counts;
      }, {});

    // Collect all comments authored by user plus their descendant replies
    const commentIdsToDelete = new Map<string, Types.ObjectId>();
    const otherPostCommentDeltas = new Map<string, number>();

    let currentLevel: Types.ObjectId[] = [];
    for (const c of userAuthoredComments) {
      const cid = c._id.toString();
      if (!commentIdsToDelete.has(cid)) {
        commentIdsToDelete.set(cid, c._id);
        currentLevel.push(c._id);
        const pid = c.post.toString();
        if (!postIdSet.has(pid)) {
          otherPostCommentDeltas.set(
            pid,
            (otherPostCommentDeltas.get(pid) ?? 0) + 1,
          );
        }
      }
    }

    for (
      let depth = 0;
      depth < MAX_COMMENT_DEPTH && currentLevel.length > 0;
      depth++
    ) {
      const children = await this.commentModel
        .find({ parentId: { $in: currentLevel } })
        .select('_id post')
        .lean()
        .exec();

      currentLevel = [];
      for (const child of children) {
        const cid = child._id.toString();
        if (!commentIdsToDelete.has(cid)) {
          commentIdsToDelete.set(cid, child._id);
          currentLevel.push(child._id);
          const pid = child.post.toString();
          if (!postIdSet.has(pid)) {
            otherPostCommentDeltas.set(
              pid,
              (otherPostCommentDeltas.get(pid) ?? 0) + 1,
            );
          }
        }
      }
    }

    const postsComments = postIds.length
      ? await this.commentModel
          .find({ post: { $in: postIds } })
          .select('_id')
          .lean()
          .exec()
      : [];
    for (const c of postsComments) {
      commentIdsToDelete.set(c._id.toString(), c._id);
    }

    const allCommentIds = Array.from(commentIdsToDelete.values());

    // Compute follower/following count decrements for remaining users
    const followingUsersToDecrement: Types.ObjectId[] = [];
    const followerUsersToDecrement: Types.ObjectId[] = [];
    for (const f of userFollows) {
      if (f.follower.toString() === id && f.following.toString() !== id) {
        followingUsersToDecrement.push(f.following);
      }
      if (f.following.toString() === id && f.follower.toString() !== id) {
        followerUsersToDecrement.push(f.follower);
      }
    }

    // Compute likesCount decrements on other users' posts
    const otherLikedPostIds = userLikes
      .map((l) => l.postId)
      .filter((pid) => !postIdSet.has(pid.toString()));

    const cacheKeysToInvalidate = new Set<string>([
      ...postIds.map((pid) => getPostCommentsCacheKey(pid.toString())),
      ...Array.from(otherPostCommentDeltas.keys()).map((pid) =>
        getPostCommentsCacheKey(pid),
      ),
    ]);

    await Promise.all([
      this.userModel.findByIdAndDelete(userObjectId).exec(),
      this.postModel.deleteMany({ author: userObjectId }).exec(),
      this.commentModel
        .deleteMany({
          $or: [
            ...(allCommentIds.length ? [{ _id: { $in: allCommentIds } }] : []),
            { author: userObjectId },
            ...(postIds.length ? [{ post: { $in: postIds } }] : []),
          ],
        })
        .exec(),
      this.likeModel
        .deleteMany({
          $or: [
            { userId: userObjectId },
            ...(postIds.length ? [{ postId: { $in: postIds } }] : []),
          ],
        })
        .exec(),
      this.bookmarkModel
        .deleteMany({
          $or: [
            { userId: userObjectId },
            ...(postIds.length ? [{ postId: { $in: postIds } }] : []),
          ],
        })
        .exec(),
      this.followModel
        .deleteMany({
          $or: [{ follower: userObjectId }, { following: userObjectId }],
        })
        .exec(),
      this.notificationModel
        .deleteMany({
          $or: [
            { sender: userObjectId },
            { recipient: userObjectId },
            ...(postIds.length ? [{ post: { $in: postIds } }] : []),
            ...(allCommentIds.length
              ? [{ comment: { $in: allCommentIds } }]
              : []),
          ],
        })
        .exec(),
      this.commentLikeModel
        .deleteMany({
          $or: [
            { userId: userObjectId },
            ...(allCommentIds.length
              ? [{ commentId: { $in: allCommentIds } }]
              : []),
          ],
        })
        .exec(),
      ...(followingUsersToDecrement.length
        ? [
            this.userModel
              .updateMany(
                {
                  _id: { $in: followingUsersToDecrement },
                  followersCount: { $gt: 0 },
                },
                { $inc: { followersCount: -1 } },
              )
              .exec(),
          ]
        : []),
      ...(followerUsersToDecrement.length
        ? [
            this.userModel
              .updateMany(
                {
                  _id: { $in: followerUsersToDecrement },
                  followingCount: { $gt: 0 },
                },
                { $inc: { followingCount: -1 } },
              )
              .exec(),
          ]
        : []),
      ...(otherLikedPostIds.length
        ? [
            this.postModel
              .updateMany(
                { _id: { $in: otherLikedPostIds }, likesCount: { $gt: 0 } },
                { $inc: { likesCount: -1 } },
              )
              .exec(),
          ]
        : []),
      ...Array.from(otherPostCommentDeltas.entries()).map(([pid, count]) =>
        this.postModel
          .updateOne({ _id: new Types.ObjectId(pid) }, [
            {
              $set: {
                commentsCount: {
                  $max: [0, { $subtract: ['$commentsCount', count] }],
                },
              },
            },
          ])
          .exec(),
      ),
      ...(Object.keys(deletedTagCounts).length
        ? [
            this.tagModel
              .bulkWrite(
                Object.entries(deletedTagCounts).map(([name, count]) => ({
                  updateOne: {
                    filter: { name },
                    update: [
                      {
                        $set: {
                          postsCount: {
                            $max: [0, { $subtract: ['$postsCount', count] }],
                          },
                        },
                      },
                    ],
                  },
                })),
              )
              .then(() => undefined),
          ]
        : []),
      ...Array.from(cacheKeysToInvalidate).map((key) =>
        this.redisService.del(key),
      ),
    ]);

    return { message: 'User deleted successfully' };
  }
}
