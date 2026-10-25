export interface ProfileStats {
  postsCount: number;
  followersCount: number;
  followingCount: number;
  totalLikes: number;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  bio?: string;
  avatarUrl?: string;
  coverUrl?: string;
  experienceLevel?: 'Beginner' | 'Intermediate' | 'Professional' | 'Expert';
  favoriteFishingType?: string;
  stats: ProfileStats;
  isOwner?: boolean;
}

export interface UpdateProfilePayload {
  displayName?: string;
  bio?: string;
  experienceLevel?: string;
  favoriteFishingType?: string;
  avatarUrl?: string;
  coverUrl?: string;
}