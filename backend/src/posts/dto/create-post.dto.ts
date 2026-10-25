import { Transform, Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  MaxLength,
  IsArray,
  ArrayMaxSize,
  ValidateNested,
  IsNotEmpty,
  IsUrl,
  ValidateIf,
} from 'class-validator';
import { LocationDto } from './location.dto';
import { CatchDetailsDto } from './catch-details.dto';
import { normalizeTags } from '../utils/posts.utils';

export class CreatePostDto {
  @ValidateIf(
    (o: CreatePostDto) =>
      !o.images ||
      o.images.length === 0 ||
      (o.text !== undefined && o.text !== ''),
  )
  @IsString()
  @MaxLength(2000)
  @IsNotEmpty({ message: 'Post must have text or at least one image' })
  text!: string;

  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  @IsUrl({ require_tld: false }, { each: true })
  @IsOptional()
  images?: string[];

  @IsString()
  @IsOptional()
  video?: string;

  @ValidateNested()
  @Type(() => LocationDto)
  @IsOptional()
  location?: LocationDto;

  @ValidateNested()
  @Type(() => CatchDetailsDto)
  @IsOptional()
  catchDetails?: CatchDetailsDto;

  @Transform(normalizeTags)
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(30, { each: true })
  @IsOptional()
  tags?: string[];
}
