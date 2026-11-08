export interface PostAuthor {
  id: string | number
  name: string
  avatar?: string
}

export interface Post {
  id: string | number
  title: string
  content?: string
  description?: string
  images: string[]
  weight?: number | string
  fishType?: string
  bait?: string
  tags: string[]
  locationName?: string
  isLocationHidden: boolean
  authorId?: string | number
  authorName?: string
  createdAt: string
  likesCount?: number
  likedByMe?: boolean
  commentsCount?: number
  bookmarkedByMe?: boolean;
}