import { IsOptional, IsString } from 'class-validator';

export class SearchTagsDto {
  @IsString()
  @IsOptional()
  q?: string;
}
