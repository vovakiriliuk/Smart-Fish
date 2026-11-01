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
};