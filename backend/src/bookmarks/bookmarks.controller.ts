import {
  Controller,
  Post,
  Delete,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BookmarksService } from './bookmarks.service';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { PaginationDto } from 'src/posts/dto/pagination.dto';
import { DEFAULT_PAGINATION_LIMIT } from 'src/common/const/common.const';

@Controller()
export class BookmarksController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post('posts/:id/bookmark')
  async addBookmark(
    @Param('id') postId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.bookmarksService.addBookmark(userId, postId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete('posts/:id/bookmark')
  async removeBookmark(
    @Param('id') postId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.bookmarksService.removeBookmark(userId, postId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('bookmarks/me')
  async getUserBookmarks(
    @CurrentUser('sub') userId: string,
    @Query() query: PaginationDto,
  ) {
    const limit = query.limit ?? DEFAULT_PAGINATION_LIMIT;

    return this.bookmarksService.getUserBookmarks(userId, limit, query.cursor);
  }
}
