import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { PaginationDto } from './pagination.dto';
import { Transform } from 'class-transformer';

export enum FeedSort {
  POPULAR = 'popular',
  LATEST = 'latest',
}

export class FeedQueryDto extends PaginationDto {
  @IsEnum(FeedSort)
  @IsOptional()
  sort?: FeedSort;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @IsOptional()
  species?: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @IsOptional()
  method?: string;
}
