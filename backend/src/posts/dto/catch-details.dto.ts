import {
  IsString,
  MaxLength,
  IsOptional,
  IsNumber,
  Min,
  Max,
  IsPositive,
} from 'class-validator';

export class CatchDetailsDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  species?: string;

  @IsNumber()
  @Min(0.01)
  @Max(500)
  @IsPositive()
  @IsOptional()
  weight?: number;

  @IsNumber()
  @Min(1)
  @Max(500)
  @IsPositive()
  @IsOptional()
  length?: number;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  method?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  bait?: string;
}
