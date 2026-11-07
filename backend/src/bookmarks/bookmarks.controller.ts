import { Controller, Post, Delete, Get, Param, Query, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BookmarksService } from './bookmarks.service';

@Controller()
export class BookmarksController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post('posts/:id/bookmark')
  async addBookmark(@Param('id') postId: string, @Request() req) {
    const userId = req.user.sub || req.user._id || req.user.id;
    return this.bookmarksService.addBookmark(userId, postId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete('posts/:id/bookmark')
  async removeBookmark(@Param('id') postId: string, @Request() req) {
    const userId = req.user.sub || req.user._id || req.user.id;
    return this.bookmarksService.removeBookmark(userId, postId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('bookmarks/me')
  async getUserBookmarks(
    @Request() req,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
  ) {
    const userId = req.user.sub || req.user._id || req.user.id;
    const parsedLimit = limit ? parseInt(limit, 10) : 10;
    return this.bookmarksService.getUserBookmarks(userId, parsedLimit, cursor);
  }
}