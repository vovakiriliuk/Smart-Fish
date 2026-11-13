import { ref, unref, type MaybeRef } from 'vue';
import { CommentService } from '../services/CommentService';
import { useAuthStore } from '../stores/auth';
import type { CommentItemType } from '../types/comment';

export interface UseCommentsOptions {
  onCommentsCountChange?: (delta: number) => void;
}

function countSubtree(node: CommentItemType): number {
  let count = 1;
  if (node.replies && node.replies.length > 0) {
    for (const reply of node.replies) {
      count += countSubtree(reply);
    }
  }
  return count;
}

function insertCommentIntoTree(
  tree: CommentItemType[],
  newComment: CommentItemType,
  parentId?: string | null
): boolean {
  if (!parentId) {
    tree.push(newComment);
    return true;
  }

  for (const node of tree) {
    if (node._id === parentId) {
      if (!node.replies) {
        node.replies = [];
      }
      node.replies.push(newComment);
      return true;
    }
    if (node.replies && node.replies.length > 0) {
      const inserted = insertCommentIntoTree(node.replies, newComment, parentId);
      if (inserted) return true;
    }
  }

  return false;
}

function updateCommentInTree(
  tree: CommentItemType[],
  updatedComment: CommentItemType
): boolean {
  for (const node of tree) {
    if (node._id === updatedComment._id) {
      node.text = updatedComment.text;
      node.updatedAt = updatedComment.updatedAt;
      return true;
    }
    if (node.replies && node.replies.length > 0) {
      const updated = updateCommentInTree(node.replies, updatedComment);
      if (updated) return true;
    }
  }
  return false;
}

function removeCommentFromTree(
  list: CommentItemType[],
  id: string
): { removed: boolean; deletedCount: number } {
  const index = list.findIndex((c) => c._id === id);
  if (index !== -1) {
    const [removedNode] = list.splice(index, 1);
    return { removed: true, deletedCount: countSubtree(removedNode) };
  }

  for (const item of list) {
    if (item.replies && item.replies.length > 0) {
      const res = removeCommentFromTree(item.replies, id);
      if (res.removed) return res;
    }
  }

  return { removed: false, deletedCount: 0 };
}

export function useComments(
  postId: MaybeRef<string>,
  options: UseCommentsOptions = {}
) {
  const comments = ref<CommentItemType[]>([]);
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);
  const submitting = ref<boolean>(false);

  const authStore = useAuthStore();

  const getCurrentUserInfo = () => {
    const user = authStore.user as any;
    let userId = String(user?._id || user?.id || user?.userId || '');
    let username = String(user?.username || user?.name || '').toLowerCase().trim();
    let role = String(user?.role || '');

    if (!userId || !role) {
      try {
        const token = localStorage.getItem('token');
        const payload = token?.split('.')[1];
        if (payload) {
          const decoded = JSON.parse(atob(payload));
          if (!userId && decoded.sub) userId = String(decoded.sub);
          if (!role && decoded.role) role = String(decoded.role);
        }
      } catch {}
    }

    return { userId, username, role, isAdmin: role === 'admin' };
  };

  const canEdit = (comment: CommentItemType): boolean => {
    if (!comment) return false;
    const { userId, username } = getCurrentUserInfo();
    const authorId = String(comment.author?._id || comment.author?.id || '');
    const authorUsername = String(comment.author?.username || '').toLowerCase().trim();

    return Boolean(
      (userId && authorId && userId === authorId) ||
      (username && authorUsername && username === authorUsername)
    );
  };

  const canDelete = (comment: CommentItemType): boolean => {
    if (!comment) return false;
    const { isAdmin } = getCurrentUserInfo();
    return isAdmin || canEdit(comment);
  };

  const fetchComments = async (targetPostId?: string) => {
    const id = targetPostId || unref(postId);
    if (!id) return;

    loading.value = true;
    error.value = null;

    try {
      const response = await CommentService.getComments(id);
      comments.value = response.data || [];
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Не вдалося завантажити коментарі';
      comments.value = [];
    } finally {
      loading.value = false;
    }
  };

  const addComment = async (
    text: string,
    parentId?: string | null
  ): Promise<CommentItemType | null> => {
    const id = unref(postId);
    if (!id) return null;

    submitting.value = true;
    try {
      const response = await CommentService.createComment(id, {
        text,
        parentId: parentId || undefined,
      });

      const newComment = response.data;
      if (!newComment.replies) {
        newComment.replies = [];
      }

      insertCommentIntoTree(comments.value, newComment, parentId);
      options.onCommentsCountChange?.(1);

      return newComment;
    } catch (err: any) {
      throw err;
    } finally {
      submitting.value = false;
    }
  };

  const updateComment = async (
    id: string,
    text: string
  ): Promise<CommentItemType | null> => {
    submitting.value = true;
    try {
      const response = await CommentService.updateComment(id, { text });
      const updated = response.data;

      updateCommentInTree(comments.value, updated);
      return updated;
    } catch (err: any) {
      throw err;
    } finally {
      submitting.value = false;
    }
  };

  const deleteComment = async (id: string): Promise<boolean> => {
    try {
      await CommentService.deleteComment(id);
      const { removed, deletedCount } = removeCommentFromTree(comments.value, id);
      if (removed && deletedCount > 0) {
        options.onCommentsCountChange?.(-deletedCount);
      }
      return true;
    } catch (err: any) {
      throw err;
    }
  };

  const toggleLike = async (comment: CommentItemType): Promise<void> => {
    const prevLiked = comment.likedByMe;
    const prevCount = comment.likesCount;

    comment.likedByMe = !prevLiked;
    comment.likesCount = prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1;

    try {
      const response = prevLiked
        ? await CommentService.unlikeComment(comment._id)
        : await CommentService.likeComment(comment._id);

      if (response.data) {
        comment.likedByMe = response.data.likedByMe;
        comment.likesCount = response.data.likesCount;
      }
    } catch (err: any) {
      comment.likedByMe = prevLiked;
      comment.likesCount = prevCount;
      throw err;
    }
  };

  return {
    comments,
    loading,
    error,
    submitting,
    fetchComments,
    addComment,
    updateComment,
    deleteComment,
    toggleLike,
    canEdit,
    canDelete,
  };
}
