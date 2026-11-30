import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { DEFAULT_PAGINATION_LIMIT } from 'src/common/const/common.const';
import {
  DEFAULT_SEARCH_PAGE,
  MAX_SEARCH_LIMIT,
  MAX_SEARCH_QUERY_LENGTH,
  MIN_SEARCH_QUERY_LENGTH,
} from '../constants/search.constants';
import { SearchType } from '../enums/search-type.enum';

export class TextSearchQueryDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(MIN_SEARCH_QUERY_LENGTH, {
    message: `Search query must be at least ${MIN_SEARCH_QUERY_LENGTH} characters long`,
  })
  @MaxLength(MAX_SEARCH_QUERY_LENGTH)
  q!: string;

  @Type(() => Number)
  @IsInt()
  @Min(DEFAULT_SEARCH_PAGE)
  @IsOptional()
  page?: number = DEFAULT_SEARCH_PAGE;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_SEARCH_LIMIT)
  @IsOptional()
  limit?: number = DEFAULT_PAGINATION_LIMIT;
}

export class GlobalSearchQueryDto extends TextSearchQueryDto {
  @IsEnum(SearchType)
  @IsOptional()
  type?: SearchType = SearchType.ALL;
}
