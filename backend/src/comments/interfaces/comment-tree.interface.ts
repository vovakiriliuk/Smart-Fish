import { Types } from 'mongoose';
import { AggregatedAuthor } from 'src/posts/interfaces/aggregated-author.interface';

export interface CachedCommentNode {
  _id: Types.ObjectId | string;
  post: Types.ObjectId | string;
  author: AggregatedAuthor;
  parentId: Types.ObjectId | string | null;
  text: string;
  likesCount: number;
  depth: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  replies: CachedCommentNode[];
}

export interface CommentTreeNode extends CachedCommentNode {
  likedByMe: boolean;
  replies: CommentTreeNode[];
}
