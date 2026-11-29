export interface PostAuthor {
  id?: string | number
  _id?: string
  username?: string
  displayName?: string
  avatarUrl?: string | null
}

export interface Post {
  _id?: string
  id?: string | number
  title?: string
  content?: string
  description?: string
  images: string[]
  species?: string
  fishType?: string
  weight?: number | string
  length?: number | string
  method?: string
  bait?: string
  tags: string[]
  locationName?: string
  location?: {
    name: string
  }
  isLocationHidden?: boolean
  author?: PostAuthor
  text?: string
  catchDetails?: {
    species?: string
    weight?: number | string
    length?: number | string
    method?: string
    bait?: string
  }
  authorId?: string | number
  authorName?: string
  createdAt: string
  likesCount?: number
  isLikedByMe?: boolean
  likedByMe?: boolean
  commentsCount?: number
  bookmarkedByMe?: boolean
}
