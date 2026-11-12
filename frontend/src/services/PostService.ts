import { AxiosService } from './AxiosService';
import type { CreatePostInput } from '../types/schemas/post.schema';
import type { Post } from '../types/post';

export const PostService = {
  createPost(data: CreatePostInput) {
    return AxiosService.post<Post>('/posts', data);
  },

  getPostById(id: string) {
    return AxiosService.get<Post>(`/posts/${id}`);
  },

  updatePost(id: string, data: Partial<Post>) {
    return AxiosService.patch<Post>(`/posts/${id}`, data);
  },

  deletePost(id: string) {
    return AxiosService.delete<{ success: boolean }>(`/posts/${id}`);
  },

  async uploadImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await AxiosService.post<{ url: string }[]>('/upload/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return { ...response, data: response.data[0] };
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
