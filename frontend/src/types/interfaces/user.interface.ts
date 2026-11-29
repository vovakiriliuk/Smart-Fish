export interface User {
  id?: string;
  _id?: string;
  username: string;
  displayName: string;
  email: string;
  role?: 'user' | 'admin';
  isActive?: boolean;
  avatarUrl?: string | null;
}
