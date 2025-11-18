import { IsNumber, IsNotEmpty, Min, Max } from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';

export class LocationDto {
  @ApiProperty({ example: 40.7128, description: 'Latitude coordinate' })
  @IsNotEmpty()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({ example: -74.006, description: 'Longitude coordinate' })
  @IsNotEmpty()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;
}

export class UpdateLocationDto extends PartialType(LocationDto) {}
