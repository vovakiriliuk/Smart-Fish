import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument, UserRole } from '../users/schemas/user.schema';
import { Post, PostDocument } from '../posts/schemas/post.schema';
import { Comment, CommentDocument } from '../comments/schemas/comment.schema';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
    @InjectModel(Comment.name) private readonly commentModel: Model<CommentDocument>,
  ) {}

  async assertAdmin(userId: string): Promise<void> {
    const user = await this.userModel.findById(userId).select('role').lean().exec();
    if (!user || user.role !== UserRole.ADMIN) throw new ForbiddenException('Admin access required');
  }

  async getStats() {
    const [users, activeUsers, posts, comments] = await Promise.all([
      this.userModel.countDocuments().exec(),
      this.userModel.countDocuments({ isActive: true }).exec(),
      this.postModel.countDocuments().exec(),
      this.commentModel.countDocuments().exec(),
    ]);
    return { users, activeUsers, posts, comments };
  }

  async listUsers(query: { search?: string; status?: string; role?: UserRole; page?: number; limit?: number }) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const filter: Record<string, unknown> = {};
    if (query.search?.trim()) {
      const search = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [{ username: { $regex: search, $options: 'i' } }, { displayName: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    }
    if (query.status === 'active') filter.isActive = true;
    if (query.status === 'banned') filter.isActive = false;
    if (query.role && Object.values(UserRole).includes(query.role)) filter.role = query.role;
    const [items, total] = await Promise.all([
      this.userModel.find(filter).select('-passwordHash -hashedRefreshToken').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean().exec(),
      this.userModel.countDocuments(filter).exec(),
    ]);
    return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
  }

  async setBan(id: string, banned: boolean, actorId: string) {
    const target = await this.userModel.findById(id).select('role').exec();
    if (!target) throw new NotFoundException('User not found');
    if (id === actorId || target.role === UserRole.ADMIN) throw new ForbiddenException('This user cannot be banned');
    return this.userModel.findByIdAndUpdate(id, { isActive: !banned, hashedRefreshToken: banned ? null : undefined }, { new: true }).select('-passwordHash -hashedRefreshToken').lean().exec();
  }

  async deleteUser(id: string, actorId: string) {
    const target = await this.userModel.findById(id).select('role').exec();
    if (!target) throw new NotFoundException('User not found');
    if (id === actorId || target.role === UserRole.ADMIN) throw new ForbiddenException('This user cannot be deleted');
    await this.userModel.findByIdAndDelete(id).exec();
    return { message: 'User deleted successfully' };
  }
}
