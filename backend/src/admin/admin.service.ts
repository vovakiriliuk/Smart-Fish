import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument, UserRole } from '../users/schemas/user.schema';
import { Post, PostDocument } from '../posts/schemas/post.schema';
import { Comment, CommentDocument } from '../comments/schemas/comment.schema';
import { Like, LikeDocument } from '../like/schemas/like.schema';
import { Follow, FollowDocument } from '../follows/schemas/follow.schema';
import { Bookmark } from '../bookmarks/schemas/bookmark.schema';
import { Document } from 'mongoose';
import {
  Notification,
  NotificationDocument,
} from '../notifications/schemas/notification.schema';
import {
  CommentLike,
  CommentLikeDocument,
} from '../comments/schemas/comment-like.schema';
import { Tag, TagDocument } from '../tags/schemas/tags.schema';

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
  ) {}

  async assertAdmin(userId: string): Promise<void> {
    const user = await this.userModel
      .findById(userId)
      .select('role')
      .lean()
      .exec();
    if (!user || user.role !== UserRole.ADMIN)
      throw new ForbiddenException('Admin access required');
  }

  async getStats() {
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
        .countDocuments({
          createdAt: { $gte: new Date(Date.now() - 7 * 86400000) },
        })
        .exec(),
      this.postModel
        .countDocuments({
          createdAt: { $gte: new Date(Date.now() - 7 * 86400000) },
        })
        .exec(),
      this.commentModel
        .countDocuments({
          createdAt: { $gte: new Date(Date.now() - 7 * 86400000) },
        })
        .exec(),
      this.likeModel
        .countDocuments({
          createdAt: { $gte: new Date(Date.now() - 7 * 86400000) },
        })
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
      const search = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { displayName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (query.status === 'active') filter.isActive = true;
    if (query.status === 'banned') filter.isActive = false;
    if (query.role && Object.values(UserRole).includes(query.role))
      filter.role = query.role;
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
    if (id === actorId || target.role === UserRole.ADMIN)
      throw new ForbiddenException('This user cannot be banned');
    const shouldBan = banned ?? target.isActive;
    return this.userModel
      .findByIdAndUpdate(
        id,
        {
          isActive: !shouldBan,
          ...(shouldBan ? { hashedRefreshToken: null } : {}),
        },
        { new: true },
      )
      .select('-passwordHash -hashedRefreshToken')
      .lean()
      .exec();
  }

  async deleteUser(id: string, actorId: string) {
    const target = await this.userModel.findById(id).select('role').exec();
    if (!target) throw new NotFoundException('User not found');
    if (id === actorId || target.role === UserRole.ADMIN)
      throw new ForbiddenException('This user cannot be deleted');
    const posts = await this.postModel
      .find({ author: id })
      .select('_id tags')
      .lean()
      .exec();
    const postIds = posts.map((post) => post._id);
    const deletedTagCounts = posts
      .flatMap((post) => post.tags ?? [])
      .reduce<Record<string, number>>((counts, tag) => {
        counts[tag] = (counts[tag] ?? 0) + 1;
        return counts;
      }, {});
    const comments = await this.commentModel
      .find({ author: id })
      .select('_id')
      .lean()
      .exec();
    const commentIds = comments.map((comment) => comment._id);
    await Promise.all([
      this.userModel.findByIdAndDelete(id).exec(),
      this.postModel.deleteMany({ author: id }).exec(),
      this.commentModel
        .deleteMany({ $or: [{ author: id }, { post: { $in: postIds } }] })
        .exec(),
      this.likeModel
        .deleteMany({ $or: [{ userId: id }, { postId: { $in: postIds } }] })
        .exec(),
      this.bookmarkModel
        .deleteMany({ $or: [{ userId: id }, { postId: { $in: postIds } }] })
        .exec(),
      this.followModel
        .deleteMany({ $or: [{ follower: id }, { following: id }] })
        .exec(),
      this.notificationModel
        .deleteMany({
          $or: [
            { sender: id },
            { recipient: id },
            { post: { $in: postIds } },
            { comment: { $in: commentIds } },
          ],
        })
        .exec(),
      this.commentLikeModel
        .deleteMany({
          $or: [{ userId: id }, { commentId: { $in: commentIds } }],
        })
        .exec(),
      ...(Object.keys(deletedTagCounts).length
        ? [
            this.tagModel
              .bulkWrite(
                Object.entries(deletedTagCounts).map(([name, count]) => ({
                  updateOne: {
                    filter: { name, postsCount: { $gte: count } },
                    update: { $inc: { postsCount: -count } },
                  },
                })),
              )
              .then(() => undefined),
          ]
        : []),
    ]);
    return { message: 'User deleted successfully' };
  }
}
