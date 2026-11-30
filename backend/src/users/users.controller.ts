import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import multer from 'multer';
import { UsersService } from './users.service';
import { PostsService } from '../posts/posts.service';
import { UploadService } from '../upload/upload.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '../posts/dto/pagination.dto';
import { OptionalJwtAuthGuard } from 'src/auth/guards/optional-jwt-auth.guard';
import { TextSearchQueryDto } from 'src/search/dto/search-query.dto';
import { DEFAULT_PAGINATION_LIMIT } from 'src/common/const/common.const';
import { DEFAULT_SEARCH_PAGE } from 'src/search/constants/search.constants';

const AVATAR_MAX_SIZE = 5 * 1024 * 1024;
const COVER_MAX_SIZE = 10 * 1024 * 1024;

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly postsService: PostsService,
    private readonly uploadService: UploadService,
  ) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Get('search')
  async searchUsers(
    @Query() query: TextSearchQueryDto,
    @CurrentUser('sub') currentUserId?: string,
  ) {
    return this.usersService.searchUsers(
      query.q,
      query.page ?? DEFAULT_SEARCH_PAGE,
      query.limit ?? DEFAULT_PAGINATION_LIMIT,
      currentUserId,
    );
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':username')
  async getProfile(
    @Param('username') username: string,
    @CurrentUser('sub') currentUserId?: string,
  ) {
    return this.usersService.getPublicProfile(username, currentUserId);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':username/posts')
  async getUserPosts(
    @Param('username') username: string,
    @Query() query: PaginationDto,
    @CurrentUser('sub') currentUserId?: string,
  ) {
    const user = await this.usersService.findActiveByUsername(username);
    const limit = query.limit ?? 20;
    return this.postsService.getUserPosts(
      (user._id as unknown as string).toString(),
      limit,
      query.cursor,
      currentUserId,
    );
  }

  @Get(':username/stats')
  async getUserStats(@Param('username') username: string) {
    const user = await this.usersService.findActiveByUsername(username);
    const userId = (user._id as unknown as string).toString();
    const [counts, totalLikes] = await Promise.all([
      this.usersService.getStats(userId),
      this.postsService.getTotalLikesByUser(userId),
    ]);

    return { ...counts, totalLikes };
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('me')
  async updateProfile(
    @CurrentUser('sub') userId: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.updateProfile(userId, dto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('me/avatar')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: multer.memoryStorage(),
      limits: { fileSize: AVATAR_MAX_SIZE },
    }),
  )
  async updateAvatar(
    @CurrentUser('sub') userId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const [result] = await this.uploadService.uploadImages([file], userId);
    return this.usersService.updateAvatar(userId, result.url);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('me/cover')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: multer.memoryStorage(),
      limits: { fileSize: COVER_MAX_SIZE },
    }),
  )
  async updateCover(
    @CurrentUser('sub') userId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const [result] = await this.uploadService.uploadImages([file], userId);
    return this.usersService.updateCover(userId, result.url);
  }
}
