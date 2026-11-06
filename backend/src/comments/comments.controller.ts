import {
  Body,
  Controller,
  Post,
  Param,
  Get,
  Patch,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { AuthGuard } from '@nestjs/passport';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ParseObjectIdPipe } from 'src/common/pipes/parse-object-id.pipe';
import { SanitizeHtmlPipe } from 'src/common/pipes/sanitize-html.pipe';
import { OptionalJwtAuthGuard } from 'src/auth/guards/optional-jwt-auth.guard';
import { UpdateCommentDto } from './dto/update-comment.dto';
import type { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';

@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post('posts/:postId/comments')
  async create(
    @Param('postId', ParseObjectIdPipe) postId: string,
    @Body(new SanitizeHtmlPipe()) createCommentDto: CreateCommentDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.commentsService.create(postId, createCommentDto, userId);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get('posts/:postId/comments')
  async getPostComments(
    @Param('postId', ParseObjectIdPipe) postId: string,
    @CurrentUser('sub') currentUserId?: string,
  ) {
    return this.commentsService.getPostComments(postId, currentUserId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('comments/:id')
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body(new SanitizeHtmlPipe()) updateCommentDto: UpdateCommentDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.commentsService.update(id, updateCommentDto, userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete('comments/:id')
  async remove(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ) {
    await this.commentsService.remove(id, user);
    return { message: 'Comment successfully deleted' };
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('comments/:id/like')
  async like(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.commentsService.like(id, userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete('comments/:id/like')
  async unlike(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.commentsService.unlike(id, userId);
  }
}
