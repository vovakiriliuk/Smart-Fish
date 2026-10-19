import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Post, PostDocument } from './schemas/post.schema';
import { CreatePostDto } from './dto/create-post.dto';
import { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
  ) {}

  //TODO on full Post API after full User schema implementation: increment user's postsCount
  async create(
    createPostDto: CreatePostDto,
    userId: string,
  ): Promise<PostDocument> {
    const createdPost = new this.postModel({
      ...createPostDto,
      author: userId,
    });

    return createdPost.save();
  }

  async findOne(id: string): Promise<PostDocument> {
    //TODO on full Post API after full User schema implementation: add avatar to .populate
    const post = await this.postModel
      .findById(id)
      .populate('author', 'username displayName')
      .exec();

    if (!post) {
      throw new NotFoundException(`Post with this ID not found`);
    }

    return post;
  }

  //TODO on full Post API after full User schema implementation: decrement user's postsCount
  async remove(id: string, user: JwtPayload): Promise<void> {
    const post = await this.postModel.findById(id).exec();

    if (!post) {
      throw new NotFoundException(`Post with this ID not found`);
    }

    //TODO on full Post API after full User schema implementation: check for admin role
    if (user.sub !== post.author.toString()) {
      throw new ForbiddenException(
        'You do not have permission to delete this post',
      );
    }

    await this.postModel.findByIdAndDelete(id).exec();
  }

  async getPopularFeed(limit: number, cursor?: string) {
    const query = cursor ? { _id: { $lt: cursor } } : {};

    //TODO on full Post API after full User schema implementation: add avatar to .populate
    //sort by createdAt DESC for now
    const posts = await this.postModel
      .find(query)
      .sort({ _id: -1 })
      .limit(limit)
      .populate('author', 'username displayName')
      .exec();

    const nextCursor = posts.length > 0 ? posts[posts.length - 1]._id : null;

    return {
      data: posts,
      meta: {
        limit,
        nextCursor,
      },
    };
  }

  async getUserPosts(authorId: string, limit: number, cursor?: string) {
    const query: Record<string, unknown> = { author: authorId };
    if (cursor) {
      query['_id'] = { $lt: cursor };
    }

    const posts = await this.postModel
      .find(query)
      .sort({ _id: -1 })
      .limit(limit)
      .populate('author', 'username displayName avatarUrl')
      .exec();

    const nextCursor = posts.length > 0 ? posts[posts.length - 1]._id : null;

    return {
      data: posts,
      meta: {
        limit,
        nextCursor,
      },
    };
  }

  async getTotalLikesByUser(authorId: string): Promise<number> {
    const result = await this.postModel
      .aggregate([
        { $match: { author: new Types.ObjectId(authorId) } },
        { $group: { _id: null, total: { $sum: '$likesCount' } } },
      ])
      .exec();

    return result.length > 0 ? (result[0].total as number) : 0;
  }
}
