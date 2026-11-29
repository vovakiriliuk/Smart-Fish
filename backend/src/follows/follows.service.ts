import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Follow, FollowDocument } from './schemas/follow.schema';
import { UsersService } from 'src/users/users.service';
import { Model, Types } from 'mongoose';
import { USER_SUMMARY_POPULATE } from 'src/common/const/common.const';
import { NotificationsService } from 'src/notifications/notifications.service';
import { NotificationType } from 'src/notifications/schemas/notification.schema';

@Injectable()
export class FollowsService {
  constructor(
    @InjectModel(Follow.name)
    private readonly followModel: Model<FollowDocument>,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    private readonly notifications: NotificationsService,
  ) {}

  async follow(followerId: string, targetUsername: string) {
    const targetUser =
      await this.usersService.findActiveByUsername(targetUsername);

    if (targetUser._id.toString() === followerId) {
      throw new BadRequestException('You cannot follow yourself');
    }

    let isNewFollow = false;

    try {
      await this.followModel.create({
        follower: new Types.ObjectId(followerId),
        following: targetUser._id,
      });
      isNewFollow = true;
    } catch (e: unknown) {
      if ((e as { code?: number }).code === 11000) {
        isNewFollow = false;
      } else {
        throw e;
      }
    }

    let followersCount = targetUser.followersCount;

    if (isNewFollow) {
      followersCount = await this.usersService.incrementFollowCount(
        followerId,
        targetUser._id,
      );
      await this.notifications.create({
        recipient: targetUser._id,
        sender: followerId,
        type: NotificationType.FOLLOW,
        message: 'На вас підписалися',
      });
    }

    return { isFollowing: true, followersCount };
  }

  async unfollow(followerId: string, targetUsername: string) {
    const targetUser =
      await this.usersService.findActiveByUsername(targetUsername);

    if (targetUser._id.toString() === followerId) {
      throw new BadRequestException('You cannot unfollow yourself');
    }

    const deletedFollow = await this.followModel
      .findOneAndDelete({
        follower: new Types.ObjectId(followerId),
        following: targetUser._id,
      })
      .exec();

    let followersCount = targetUser.followersCount;

    if (deletedFollow) {
      followersCount = await this.usersService.decrementFollowCount(
        followerId,
        targetUser._id,
      );
    }

    return { isFollowing: false, followersCount };
  }

  private async getFollowList(
    username: string,
    direction: 'followers' | 'following',
    limit: number,
    cursor?: string,
  ) {
    const targetUser = await this.usersService.findActiveByUsername(username);
    const filterKey = direction === 'followers' ? 'following' : 'follower';
    const populateKey = direction === 'followers' ? 'follower' : 'following';

    const query: Record<string, unknown> = { [filterKey]: targetUser._id };

    if (cursor) {
      if (!Types.ObjectId.isValid(cursor)) {
        throw new BadRequestException('Invalid cursor format');
      }
      query._id = { $lt: new Types.ObjectId(cursor) };
    }

    const follows = await this.followModel
      .find(query)
      .sort({ _id: -1 })
      .limit(limit + 1)
      .populate({
        path: populateKey,
        select: USER_SUMMARY_POPULATE,
        match: { isActive: true },
      })
      .lean()
      .exec();

    const hasNextPage = follows.length > limit;
    if (hasNextPage) {
      follows.pop();
    }

    const nextCursor = hasNextPage
      ? follows[follows.length - 1]._id.toString()
      : null;

    const users = follows.map((f) => f[populateKey]).filter((u) => u != null);
    return { data: users, meta: { limit, nextCursor } };
  }

  async getFollowers(username: string, limit: number, cursor?: string) {
    return this.getFollowList(username, 'followers', limit, cursor);
  }

  async getFollowing(username: string, limit: number, cursor?: string) {
    return this.getFollowList(username, 'following', limit, cursor);
  }

  async isFollowing(
    followerId: string,
    followingId: string | Types.ObjectId,
  ): Promise<boolean> {
    return (await this.followModel
      .exists({
        follower: new Types.ObjectId(followerId),
        following: new Types.ObjectId(followingId),
      })
      .exec())
      ? true
      : false;
  }

  async getFollowingIds(followerId: string): Promise<Types.ObjectId[]> {
    const followings = await this.followModel
      .find({ follower: new Types.ObjectId(followerId) })
      .select('following')
      .lean()
      .exec();

    return followings.map((f) => new Types.ObjectId(f.following));
  }
}
