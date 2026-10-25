import { Types } from 'mongoose';

export interface AggregatedAuthor {
  _id: Types.ObjectId;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
}
