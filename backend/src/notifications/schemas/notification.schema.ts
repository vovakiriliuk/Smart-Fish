import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';
import { Post } from '../../posts/schemas/post.schema';
import { Comment } from '../../comments/schemas/comment.schema';
export type NotificationDocument = HydratedDocument<Notification>;
export enum NotificationType {
  LIKE = 'like',
  COMMENT = 'comment',
  FOLLOW = 'follow',
  MENTION = 'mention',
}
@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Notification {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: User.name,
    required: true,
  })
  recipient!: Types.ObjectId;
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: User.name,
    required: true,
  })
  sender!: Types.ObjectId;
  @Prop({ type: String, enum: NotificationType, required: true })
  type!: NotificationType;
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: Post.name, default: null })
  post?: Types.ObjectId;
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: Comment.name,
    default: null,
  })
  comment?: Types.ObjectId;
  @Prop({ required: true, maxlength: 500 }) message!: string;
  @Prop({ default: false }) isRead!: boolean;
  @Prop({ default: false }) emailSent!: boolean;
  createdAt!: Date;
}
export const NotificationSchema = SchemaFactory.createForClass(Notification);
NotificationSchema.index({ recipient: 1, createdAt: -1 });
NotificationSchema.index({ recipient: 1, isRead: 1 });
