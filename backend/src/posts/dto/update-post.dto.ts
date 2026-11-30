import { Transform, Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  MaxLength,
  IsArray,
  ArrayMaxSize,
  ValidateNested,
  ValidateIf,
  IsUrl,
} from 'class-validator';
import { LocationDto } from './location.dto';
import { CatchDetailsDto } from './catch-details.dto';
import { normalizeTags } from '../utils/posts.utils';

export class UpdatePostDto {
  @IsString()
  @MaxLength(2000)
  @IsOptional()
  text?: string;

  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  @IsUrl({ require_tld: false }, { each: true })
  @IsOptional()
  images?: string[];

  @IsString()
  @IsOptional()
  video?: string;

  @ValidateIf((_, value) => value !== null && value !== undefined)
  @ValidateNested()
  @Type(() => LocationDto)
  @IsOptional()
  location?: LocationDto | null;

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
