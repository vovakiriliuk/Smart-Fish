export interface ProfileStats {
  postsCount: number;
  followersCount: number;
  followingCount: number;
  totalLikes: number;
}

export interface UserProfile {
  id?: string;
  _id?: string;
  username: string;
  displayName: string;
  bio?: string;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  experienceLevel?: 'Beginner' | 'Intermediate' | 'Professional' | 'Expert' | string;
  favoriteFishingType?: string;
  stats: ProfileStats;
  isOwner?: boolean;
  isFollowing?: boolean;
}

export interface UpdateProfilePayload {
  displayName?: string;
  bio?: string;
  experienceLevel?: string;
  favoriteFishingType?: string;
  avatarUrl?: string;
  coverUrl?: string;
}

export interface FollowUser {
  _id?: string;
  id?: string;
  username: string;
  displayName?: string;
  avatarUrl?: string | null;
  bio?: string;
}
