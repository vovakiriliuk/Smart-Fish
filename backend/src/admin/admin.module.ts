import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../users/schemas/user.schema';
import { Post, PostSchema } from '../posts/schemas/post.schema';
import { Comment, CommentSchema } from '../comments/schemas/comment.schema';
import { Like, LikeSchema } from '../like/schemas/like.schema';
import { Follow, FollowSchema } from '../follows/schemas/follow.schema';
import { Bookmark, BookmarkSchema } from '../bookmarks/schemas/bookmark.schema';
import {
  Notification,
  NotificationSchema,
} from '../notifications/schemas/notification.schema';
import {
  CommentLike,
  CommentLikeSchema,
} from '../comments/schemas/comment-like.schema';
import { Tag, TagSchema } from '../tags/schemas/tags.schema';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminUsersController } from './admin-users.controller';
import { AdminModerationController } from './admin-moderation.controller';
import { PostsModule } from '../posts/posts.module';
import { CommentsModule } from '../comments/comments.module';
import { RedisModule } from '../redis/redis.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Post.name, schema: PostSchema },
      { name: Comment.name, schema: CommentSchema },
      { name: Like.name, schema: LikeSchema },
      { name: Follow.name, schema: FollowSchema },
      { name: Bookmark.name, schema: BookmarkSchema },
      { name: Notification.name, schema: NotificationSchema },
      { name: CommentLike.name, schema: CommentLikeSchema },
      { name: Tag.name, schema: TagSchema },
    ]),
    PostsModule,
    CommentsModule,
    RedisModule,
  ],
  controllers: [
    AdminController,
    AdminUsersController,
    AdminModerationController,
  ],
  providers: [AdminService],
})
export class AdminModule {}
