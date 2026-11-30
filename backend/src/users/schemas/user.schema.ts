import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

export enum ExperienceLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  EXPERT = 'expert',
}

export enum FishingType {
  FRESHWATER = 'freshwater',
  SALTWATER = 'saltwater',
  FLY_FISHING = 'fly-fishing',
  ICE_FISHING = 'ice-fishing',
  DEEP_SEA = 'deep-sea',
  SHORE = 'shore',
  OTHER = 'other',
}

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

@Schema({ timestamps: true })
export class User {
  @Prop({ unique: true, required: true })
  username!: string;

  @Prop({ unique: true, required: true })
  email!: string;

  @Prop({})
  passwordHash?: string;

  @Prop({ required: true })
  displayName!: string;

  @Prop({ maxlength: 500, default: '' })
  bio!: string;

  @Prop({ type: String, default: null })
  avatarUrl?: string | null;

  @Prop({ type: String, default: null })
  coverUrl?: string | null;

  @Prop({ type: String, enum: ExperienceLevel, default: null })
  experienceLevel?: ExperienceLevel | null;

  @Prop({ type: String, enum: FishingType, default: null })
  favoriteFishingType?: FishingType | null;

  @Prop({ default: true })
  isActive!: boolean;

  @Prop({ default: 0 })
  postsCount!: number;

  @Prop({ default: 0 })
  followersCount!: number;

  @Prop({ default: 0 })
  followingCount!: number;

  @Prop({ enum: UserRole, default: UserRole.USER })
  role!: UserRole;

  @Prop()
  hashedRefreshToken?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index({ username: 'text', displayName: 'text' });
