import {
  IsMongoId,
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  Matches,
  IsEmail,
  IsUrl,
  IsOptional,
  IsBoolean,
  ValidateIf,
} from 'class-validator';
import { UserRole } from '../schemas/user.schema';
import mongoose from 'mongoose';

export class SanitizedUserDto {
  @IsMongoId()
  @IsNotEmpty()
  _id!: mongoose.Types.ObjectId;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[a-z0-9_]+$/)
  username!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(50)
  displayName!: string;

  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ValidateIf((o: SanitizedUserDto) => o.avatarUrl !== null)
  @IsUrl()
  @IsOptional()
  avatarUrl?: string | null;

  @IsString()
  @IsNotEmpty()
  role!: UserRole;

  @IsBoolean()
  @IsNotEmpty()
  isActive!: boolean;
}
