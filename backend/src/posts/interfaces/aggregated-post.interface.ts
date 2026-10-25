import { Types } from 'mongoose';
import { Location } from '../schemas/location.schema';
import { CatchDetails } from '../schemas/post.schema';
import { AggregatedAuthor } from './aggregated-author.interface';

export interface AggregatedPost {
  _id: Types.ObjectId;
  author: AggregatedAuthor | Types.ObjectId;
  text: string;
  images?: string[];
  video?: string | null;
  location?: Location;
  catchDetails?: CatchDetails;
  tags: string[];
  likesCount: number;
  commentsCount: number;
  score: number;
  hoursAge?: number;
  createdAt: Date;
  updatedAt: Date;
}
