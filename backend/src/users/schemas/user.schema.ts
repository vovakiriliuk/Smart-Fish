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

  @Prop({ default: null })
  avatarUrl?: string | null;

  @Prop({ default: null })
  coverUrl?: string | null;

  @Prop({ enum: ExperienceLevel, default: null })
  experienceLevel?: ExperienceLevel | null;

  @Prop({ enum: FishingType, default: null })
  favoriteFishingType?: FishingType | null;

  @Prop({ default: true })
  isActive!: boolean;

  @Prop({ default: 0 })
  postsCount!: number;

  @Prop({ default: 0 })
  followersCount!: number;

  @Prop({ default: 0 })
  followingCount!: number;

  @Prop()
  hashedRefreshToken?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
