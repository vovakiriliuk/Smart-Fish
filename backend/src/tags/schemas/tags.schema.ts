import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type TagDocument = HydratedDocument<Tag>;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Tag {
  @Prop({ required: true, lowercase: true, trim: true })
  name!: string;

  @Prop({ default: 0, min: 0 })
  postsCount!: number;

  createdAt?: Date;
}

export const TagSchema = SchemaFactory.createForClass(Tag);

TagSchema.index({ name: 1 }, { unique: true });
TagSchema.index({ postsCount: -1 });
TagSchema.index({ name: 'text' });
