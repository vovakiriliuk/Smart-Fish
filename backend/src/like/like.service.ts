import { Injectable } from '@nestjs/common';
import { Like, LikeDocument } from './schemas/like.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { CreateLikeDto } from './dto/create-like.dto';
import { Post, PostDocument } from 'src/posts/schemas/post.schema';

@Injectable()
export class LikeService {
  constructor(
    @InjectModel(Like.name) private readonly likeModel: Model<Like>,
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
  ) {}

  async createLike(
    userId: string,
    { postId }: CreateLikeDto,
  ): Promise<Like | null> {
    let like: LikeDocument;
    try {
      like = await this.likeModel.create({ userId, postId });
    } catch (e: unknown) {
      if ((e as { code: number }).code === 11000) return null;
      throw e;
    }

    await this.postModel.updateOne(
      { _id: postId },
      { $inc: { likesCount: 1 } },
    );
    return like;
  }

  async removeLike(
    userId: string,
    { postId }: CreateLikeDto,
  ): Promise<Like | null> {
    const like = await this.likeModel.findOneAndDelete({ userId, postId });
    if (!like) return null;

    await this.postModel.updateOne(
      { _id: postId, likesCount: { $gt: 0 } },
      { $inc: { likesCount: -1 } },
    );
    return like;
  }

  async getAllLikesForPost({ postId }: CreateLikeDto): Promise<Like[]> {
    return this.likeModel.find({ postId }).limit(10).lean().exec();
  }

  async getMyLikes(userId: string): Promise<Like[]> {
    return this.likeModel.find({ userId }).limit(10).lean().exec();
  }
}
