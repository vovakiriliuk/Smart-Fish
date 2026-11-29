export interface ProfileStats {
  postsCount: number
  followersCount: number
  followingCount: number
  totalLikes: number
}

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert'

export type FishingType =
  | 'freshwater'
  | 'saltwater'
  | 'fly-fishing'
  | 'ice-fishing'
  | 'deep-sea'
  | 'shore'
  | 'other'

export interface UserProfile {
  id?: string
  _id?: string
  username: string
  displayName: string
  bio?: string
  avatarUrl?: string | null
  coverUrl?: string | null
  experienceLevel?: ExperienceLevel | string | null
  favoriteFishingType?: FishingType | string | null
  stats: ProfileStats
  isOwner?: boolean
  isFollowing?: boolean
}

export interface UpdateProfilePayload {
  displayName?: string
  bio?: string
  experienceLevel?: ExperienceLevel | string | null
  favoriteFishingType?: FishingType | string | null
  avatarUrl?: string
  coverUrl?: string
}

export interface FollowUser {
  _id?: string
  id?: string
  username: string
  displayName?: string
  avatarUrl?: string | null
  bio?: string
}
