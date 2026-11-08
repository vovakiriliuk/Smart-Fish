import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Param,
  UseGuards,
  Delete,
  Get,
  Query,
} from '@nestjs/common';
import { FollowsService } from './follows.service';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { PaginationDto } from 'src/posts/dto/pagination.dto';
import { DEFAULT_PAGINATION_LIMIT } from 'src/common/const/common.const';

@Controller('users')
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  @Post(':username/follow')
  async follow(
    @CurrentUser('sub') userId: string,
    @Param('username') username: string,
  ) {
    return this.followsService.follow(userId, username);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':username/follow')
  async unfollow(
    @CurrentUser('sub') userId: string,
    @Param('username') username: string,
  ) {
    return this.followsService.unfollow(userId, username);
  }

  @Get(':username/followers')
  async getFollowers(
    @Param('username') username: string,
    @Query() query: PaginationDto,
  ) {
    const limit = query.limit ?? DEFAULT_PAGINATION_LIMIT;

    return this.followsService.getFollowers(username, limit, query.cursor);
  }

  @Get(':username/following')
  async getFollowing(
    @Param('username') username: string,
    @Query() query: PaginationDto,
  ) {
    const limit = query.limit ?? DEFAULT_PAGINATION_LIMIT;

    return this.followsService.getFollowing(username, limit, query.cursor);
  }
}
