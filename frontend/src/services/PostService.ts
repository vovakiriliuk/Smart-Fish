import { AxiosService } from './AxiosService';
import type { CreatePostInput } from '../types/schemas/post.schema';
import type { Post } from '../types/post';

export const PostService = {
  createPost(data: CreatePostInput) {
    return AxiosService.post<Post>('/posts', data);
  },

  uploadImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return AxiosService.post<{ url: string }>('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  addBookmark(postId: string) {
    return AxiosService.post<{ success: boolean }>(`/posts/${postId}/bookmark`);
  },

  removeBookmark(postId: string) {
    return AxiosService.delete<{ success: boolean }>(`/posts/${postId}/bookmark`);
  },

  getBookmarks(limit = 10, cursor?: string) {
    return AxiosService.get<{ data: Post[]; meta: { limit: number; nextCursor: string | null } }>('/bookmarks/me', {
      params: { limit, cursor },
    });
  },
};