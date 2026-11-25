export interface User {
  id?: string;
  _id?: string;
  username: string;
  displayName: string;
  email: string;
  avatarUrl?: string | null;
  role?: 'user' | 'admin' | string;
  isActive?: boolean;
}
