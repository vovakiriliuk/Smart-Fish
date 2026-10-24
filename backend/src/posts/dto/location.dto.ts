import {
  MaxLength,
  IsString,
  IsOptional,
  IsNumber,
  IsLatitude,
  IsLongitude,
  IsBoolean,
} from 'class-validator';

export class LocationDto {
  @MaxLength(200)
  @IsString()
  @IsOptional()
  name?: string;

  @IsNumber()
  @IsLatitude()
  @IsOptional()
  lat?: number;

  @IsNumber()
  @IsLongitude()
  @IsOptional()
  lng?: number;

  @IsBoolean()
  @IsOptional()
  isHidden?: boolean;
}
