import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Param,
  Patch,
  Delete,
  Query,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';
import { PaginationDto } from './dto/pagination.dto';
import { ParseObjectIdPipe } from 'src/common/pipes/parse-object-id.pipe';
import { SanitizeHtmlPipe } from 'src/common/pipes/sanitize-html.pipe';
import { OptionalJwtAuthGuard } from 'src/auth/guards/optional-jwt-auth.guard';
import { UpdatePostDto } from './dto/update-post.dto';
import { DEFAULT_PAGINATION_LIMIT } from 'src/common/const/common.const';
import { FeedQueryDto } from './dto/feed-query.dto';
import { TextSearchQueryDto } from 'src/search/dto/search-query.dto';
import { DEFAULT_SEARCH_PAGE } from 'src/search/constants/search.constants';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post()
  async create(
    @Body(new SanitizeHtmlPipe()) createPostDto: CreatePostDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.postsService.create(createPostDto, userId);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get('feed/popular')
  async getPopularFeed(
    @Query() query: FeedQueryDto,
    @CurrentUser('sub') userId?: string,
  ) {
    return this.postsService.getPopularFeed(query, userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('feed/following')
  async getFollowingFeed(
    @CurrentUser('sub') userId: string,
    @Query() query: FeedQueryDto,
  ) {
    return this.postsService.getFollowingFeed(userId, query);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get('tags/:tag')
  async getPostsByTag(
    @Param('tag') tag: string,
    @Query() query: PaginationDto,
    @CurrentUser('sub') userId?: string,
  ) {
    const limit = query.limit ?? DEFAULT_PAGINATION_LIMIT;
    return this.postsService.getPostsByTag(tag, limit, query.cursor, userId);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get('search')
  async searchPosts(
    @Query() query: TextSearchQueryDto,
    @CurrentUser('sub') userId?: string,
  ) {
    return this.postsService.searchPosts(
      query.q,
      query.page ?? DEFAULT_SEARCH_PAGE,
      query.limit ?? DEFAULT_PAGINATION_LIMIT,
      userId,
    );
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id')
  async findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser('sub') userId?: string,
  ) {
    return this.postsService.findOne(id, userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body(new SanitizeHtmlPipe()) updatePostDto: UpdatePostDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.postsService.update(id, updatePostDto, userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  async remove(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ) {
    await this.postsService.remove(id, user);

    return { message: 'Post successfully deleted' };
  }
}
