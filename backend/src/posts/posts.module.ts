import { forwardRef, Module } from '@nestjs/common';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Post, PostSchema } from './schemas/post.schema';
import { UsersModule } from 'src/users/users.module';
import { Like, LikeSchema } from 'src/like/schemas/like.schema';
import { LikeModule } from 'src/like/like.module';
import { BookmarksModule } from '../bookmarks/bookmarks.module';
import { CommentsModule } from 'src/comments/comments.module';
import { FollowsModule } from 'src/follows/follows.module';
import { TagsModule } from 'src/tags/tags.module';

@Module({
  imports: [
    forwardRef(() => UsersModule),
    LikeModule,
    CommentsModule,
    forwardRef(() => BookmarksModule),
    MongooseModule.forFeature([
      { name: Post.name, schema: PostSchema },
      { name: Like.name, schema: LikeSchema },
    ]),
    FollowsModule,
    TagsModule,
  ],
  controllers: [PostsController],
  providers: [PostsService],
  exports: [PostsService],
})
export class PostsModule {}
