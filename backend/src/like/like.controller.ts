import { Controller, Get, Post } from '@nestjs/common';
import { LikeService } from './like.service';
import { Body, Delete, Param, Req } from '@nestjs/common';
import { CreateLikeDto } from './dto/create-like.dto';

@Controller('likes')
export class LikeController {
  constructor(private readonly likeService: LikeService) {}

  @Get('me')
  getMyLikes(@Req() req: { user: { id: string } }) {
    return this.likeService.getMyLikes(req.user.id);
  }

  @Get('post/:postId')
  getAllLikesForPost(@Param() dto: CreateLikeDto) {
    return this.likeService.getAllLikesForPost(dto);
  }

  @Post()
  createLike(@Req() req: { user: { id: string } }, @Body() dto: CreateLikeDto) {
    return this.likeService.createLike(req.user.id, dto);
  }

  @Delete(':postId')
  removeLike(
    @Req() req: { user: { id: string } },
    @Param() dto: CreateLikeDto,
  ) {
    return this.likeService.removeLike(req.user.id, dto);
  }
}
