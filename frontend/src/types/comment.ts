export interface CommentAuthor {
  _id?: string;
  id?: string;
  username: string;
  displayName?: string;
  avatarUrl?: string | null;
}

export interface CommentItemType {
  _id: string;
  id?: string;
  post: string;
  author: CommentAuthor;
  parentId: string | null;
  text: string;
  likesCount: number;
  depth: number;
  createdAt: string;
  updatedAt: string;
  likedByMe: boolean;
  replies: CommentItemType[];
}

export interface CreateCommentPayload {
  text: string;
  parentId?: string | null;
}

export interface UpdateCommentPayload {
  text: string;
}

export interface CommentLikeResponse {
  commentId: string;
  likesCount: number;
  likedByMe: boolean;
}

export interface CommentsContext {
  addComment: (text: string, parentId?: string | null) => Promise<CommentItemType | null>;
  updateComment: (id: string, text: string) => Promise<CommentItemType | null>;
  deleteComment: (id: string) => Promise<boolean>;
  toggleLike: (comment: CommentItemType) => Promise<void>;
  canEdit: (comment: CommentItemType) => boolean;
  canDelete: (comment: CommentItemType) => boolean;
}

export const COMMENTS_CONTEXT_KEY = 'comments_context';
