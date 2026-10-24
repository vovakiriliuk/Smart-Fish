import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { LikeService } from './like.service';
import { Body, Delete, Param } from '@nestjs/common';
import { CreateLikeDto } from './dto/create-like.dto';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';

@Controller('likes')
export class LikeController {
  constructor(private readonly likeService: LikeService) {}

  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  getMyLikes(@CurrentUser('sub') userId: string) {
    return this.likeService.getMyLikes(userId);
  }

  @Get('post/:postId')
  getAllLikesForPost(@Param() dto: CreateLikeDto) {
    return this.likeService.getAllLikesForPost(dto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  createLike(@CurrentUser('sub') userId: string, @Body() dto: CreateLikeDto) {
    return this.likeService.createLike(userId, dto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':postId')
  removeLike(@CurrentUser('sub') userId: string, @Param() dto: CreateLikeDto) {
    return this.likeService.removeLike(userId, dto);
  }
}
