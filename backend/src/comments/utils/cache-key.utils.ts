export const getPostCommentsCacheKey = (postId: string) =>
  `post:${postId}:comments`;
