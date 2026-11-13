import { Types } from 'mongoose';

export interface FeedFilterOptions {
  authorIds?: Types.ObjectId[];
  tag?: string;
  species?: string;
  method?: string;
}
