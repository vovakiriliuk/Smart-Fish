import { Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  MaxLength,
  IsArray,
  ArrayMaxSize,
  IsNumber,
  IsBoolean,
  ValidateNested,
  IsLatitude,
  IsLongitude,
  IsPositive,
  IsNotEmpty,
} from 'class-validator';

export class LocationDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsLatitude()
  @IsOptional()
  lat?: number;

  @IsLongitude()
  @IsOptional()
  lng?: number;

  @IsBoolean()
  @IsOptional()
  isHidden?: boolean;
}

export class CatchDetailsDto {
  @IsString()
  @IsOptional()
  species?: string;

  @IsNumber()
  @IsPositive()
  @IsOptional()
  weight?: number;

  @IsNumber()
  @IsPositive()
  @IsOptional()
  length?: number;

  @IsString()
  @IsOptional()
  method?: string;

  @IsString()
  @IsOptional()
  bait?: string;
}

export class CreatePostDto {
  @IsString()
  @MaxLength(2000)
  @IsNotEmpty()
  text!: string;

  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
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

  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(30, { each: true })
  @IsOptional()
  tags?: string[];
}
