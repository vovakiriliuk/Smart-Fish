import { AxiosService } from './AxiosService';
import type {
  CommentItemType,
  CreateCommentPayload,
  UpdateCommentPayload,
  CommentLikeResponse,
} from '../types/comment';

export const CommentService = {
  getComments(postId: string) {
    return AxiosService.get<CommentItemType[]>(`/posts/${postId}/comments`);
  },

  createComment(postId: string, data: CreateCommentPayload) {
    return AxiosService.post<CommentItemType>(`/posts/${postId}/comments`, data);
  },

  updateComment(id: string, data: UpdateCommentPayload) {
    return AxiosService.patch<CommentItemType>(`/comments/${id}`, data);
  },

  deleteComment(id: string) {
    return AxiosService.delete<{ message: string }>(`/comments/${id}`);
  },

  likeComment(id: string) {
    return AxiosService.post<CommentLikeResponse>(`/comments/${id}/like`);
  },

  unlikeComment(id: string) {
    return AxiosService.delete<CommentLikeResponse>(`/comments/${id}/like`);
  },
};
