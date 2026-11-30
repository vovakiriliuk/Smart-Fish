import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { LikeModule } from './like/like.module';
import { PostsModule } from './posts/posts.module';
import { UploadModule } from './upload/upload.module';
import { RedisModule } from './redis/redis.module';
import { CommentsModule } from './comments/comments.module';
import { BookmarksModule } from './bookmarks/bookmarks.module';
import { FollowsModule } from './follows/follows.module';
import { TagsModule } from './tags/tags.module';
import { AdminModule } from './admin/admin.module';
import { NotificationsModule } from './notifications/notifications.module';
import { SearchModule } from './search/search.module';
import * as Joi from 'joi';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        PORT: Joi.number().default(3000),
        MONGODB_URI: Joi.string().required(),
        JWT_SECRET: Joi.string().required(),
        JWT_EXPIRES_IN: Joi.string().required(),
        JWT_REFRESH_SECRET: Joi.string().required(),
        JWT_REFRESH_EXPIRES_IN: Joi.string().required(),
        STORAGE_DRIVER: Joi.string().valid('local', 'r2').default('local'),
        APP_URL: Joi.string().default('http://localhost:3000'),
        R2_ACCOUNT_ID: Joi.string().when('STORAGE_DRIVER', {
          is: 'r2',
          then: Joi.required(),
        }),
        R2_ACCESS_KEY_ID: Joi.string().when('STORAGE_DRIVER', {
          is: 'r2',
          then: Joi.required(),
        }),
        R2_SECRET_ACCESS_KEY: Joi.string().when('STORAGE_DRIVER', {
          is: 'r2',
          then: Joi.required(),
        }),
        R2_BUCKET_NAME: Joi.string().when('STORAGE_DRIVER', {
          is: 'r2',
          then: Joi.required(),
        }),
        R2_PUBLIC_URL: Joi.string().when('STORAGE_DRIVER', {
          is: 'r2',
          then: Joi.required(),
        }),
        REDIS_URL: Joi.string()
          .uri({ scheme: ['redis', 'rediss'] })
          .optional()
          .allow(''),
        COMMENTS_CACHE_TTL: Joi.number().integer().positive().default(300),
      }),
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI'),
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
    LikeModule,
    PostsModule,
    UploadModule,
    RedisModule,
    CommentsModule,
    BookmarksModule,
    FollowsModule,
    TagsModule,
    AdminModule,
    NotificationsModule,
    SearchModule,
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 100 }]),
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
