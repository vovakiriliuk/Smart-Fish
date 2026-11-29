import { Controller, Delete, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { PostsService } from '../posts/posts.service';
import { CommentsService } from '../comments/comments.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from '../users/schemas/user.schema';
@Controller('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminModerationController {
  constructor(
    private readonly posts: PostsService,
    private readonly comments: CommentsService,
  ) {}
  @Delete('posts/:id') async deletePost(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    await this.posts.remove(id, user);
    return { message: 'Post successfully deleted' };
  }
  @Delete('comments/:id') async deleteComment(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    await this.comments.remove(id, user);
    return { message: 'Comment successfully deleted' };
  }
}
