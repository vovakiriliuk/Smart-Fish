import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserData } from './interfaces/created-user-data.interface';
import * as bcrypt from 'bcrypt';
import { UpdateUserDto } from './dto/update-user.dto';

const SENSITIVE_FIELDS = '-passwordHash -hashedRefreshToken -email';

const PUBLIC_FIELDS =
  'username displayName bio avatarUrl coverUrl experienceLevel favoriteFishingType postsCount followersCount followingCount createdAt';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(createUserData: CreateUserData): Promise<UserDocument> {
    const createdUser = new this.userModel(createUserData);
    return createdUser.save();
  }

  async findByEmailOrUsername(
    email: string,
    username: string,
  ): Promise<UserDocument | null> {
    return this.userModel
      .findOne({
        $or: [{ email }, { username }],
      })
      .exec();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async updateRefreshToken(userId: string, refreshToken: string | null) {
    if (refreshToken) {
      const salt = await bcrypt.genSalt(12);
      const hashed = await bcrypt.hash(refreshToken, salt);
      await this.userModel.findByIdAndUpdate(userId, {
        hashedRefreshToken: hashed,
      });
    } else {
      await this.userModel.findByIdAndUpdate(userId, {
        hashedRefreshToken: null,
      });
    }
  }

  async findActiveByUsername(username: string): Promise<UserDocument> {
    const user = await this.userModel
      .findOne({ username, isActive: true })
      .select(PUBLIC_FIELDS)
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async getStats(userId: Types.ObjectId | string) {
    const user = await this.userModel
      .findOne({ _id: userId, isActive: true })
      .select('postsCount followersCount followingCount')
      .lean()
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      posts: user.postsCount,
      followers: user.followersCount,
      following: user.followingCount,
    };
  }

  async updateProfile(
    userId: string,
    dto: UpdateUserDto,
  ): Promise<UserDocument> {
    const user = await this.userModel
      .findByIdAndUpdate(
        userId,
        { $set: dto },
        { new: true, runValidators: true },
      )
      .select(SENSITIVE_FIELDS)
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateAvatar(userId: string, url: string): Promise<UserDocument> {
    const user = await this.userModel
      .findByIdAndUpdate(userId, { $set: { avatarUrl: url } }, { new: true })
      .select(SENSITIVE_FIELDS)
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateCover(userId: string, url: string): Promise<UserDocument> {
    const user = await this.userModel
      .findByIdAndUpdate(userId, { $set: { coverUrl: url } }, { new: true })
      .select(SENSITIVE_FIELDS)
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async incrementPostsCount(userId: string): Promise<void> {
    await this.userModel
      .findByIdAndUpdate(userId, { $inc: { postsCount: 1 } })
      .exec();
  }

  async decrementPostsCount(userId: string): Promise<void> {
    await this.userModel
      .updateOne(
        { _id: userId, postsCount: { $gt: 0 } },
        { $inc: { postsCount: -1 } },
      )
      .exec();
  }
}
