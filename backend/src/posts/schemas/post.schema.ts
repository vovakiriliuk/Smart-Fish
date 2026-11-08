import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import { User } from 'src/users/schemas/user.schema';
import { Location } from './location.schema';

export type PostDocument = HydratedDocument<Post>;

@Schema({ _id: false })
export class CatchDetails {
  @Prop()
  species?: string;

  @Prop()
  weight?: number;

  @Prop()
  length?: number;

  @Prop()
  method?: string;

  @Prop()
  bait?: string;
}

@Schema({ timestamps: true })
export class Post {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: User.name,
    required: true,
  })
  author!: mongoose.Types.ObjectId;

  @Prop({ maxlength: 2000, default: '' })
  text!: string;

  @Prop({ type: [String], validate: (v: string[]) => v.length <= 5 })
  images?: string[];

  @Prop({ default: null })
  video?: string;

  @Prop({ type: Location })
  location?: Location;

  @Prop({ type: CatchDetails })
  catchDetails?: CatchDetails;

  @Prop({ type: [String], default: [] })
  tags!: string[];

  @Prop({ default: 0 })
  likesCount!: number;

  @Prop({ default: 0 })
  commentsCount!: number;

  createdAt!: Date;
  updatedAt!: Date;
}

export const PostSchema = SchemaFactory.createForClass(Post);

PostSchema.index({ author: 1, createdAt: -1 });
PostSchema.index({ tags: 1 });
PostSchema.index({ createdAt: -1 });
PostSchema.index({ likesCount: -1, commentsCount: -1, createdAt: -1 });
PostSchema.index({ text: 'text', tags: 'text' });
