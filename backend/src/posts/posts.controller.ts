import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Param,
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

  @Get('feed/popular')
  async getPopularFeed(@Query() query: PaginationDto) {
    const limit = query.limit ?? 20;

    return this.postsService.getPopularFeed(limit, query.cursor);
  }

  @Get(':id')
  async findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.postsService.findOne(id);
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
