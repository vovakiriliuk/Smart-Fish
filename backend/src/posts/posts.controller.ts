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
    @Query() query: PaginationDto,
    @CurrentUser('sub') userId?: string,
  ) {
    const limit = query.limit ?? DEFAULT_PAGINATION_LIMIT;

    return this.postsService.getPopularFeed(limit, query.cursor, userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('feed/following')
  async getFollowingFeed(
    @CurrentUser('sub') userId: string,
    @Query() query: PaginationDto,
  ) {
    const limit = query.limit ?? DEFAULT_PAGINATION_LIMIT;

    return this.postsService.getFollowingFeed(userId, limit, query.cursor);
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
