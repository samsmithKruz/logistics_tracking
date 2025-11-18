import { IsEnum, IsNotEmpty, IsOptional, IsString, IsDateString, IsBoolean, IsObject, ValidateNested } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { VehicleType } from '../schemas/driver.schema';
import { Type } from 'class-transformer';
import { LocationDto } from './update-location.dto';



export class CreateDriverDto {
  @ApiProperty({ description: 'User ID to register as driver' })
  @IsNotEmpty()
  @IsString()
  userId: string;

  @ApiProperty({ enum: VehicleType, example: VehicleType.CAR, description: 'Type of vehicle' })
  @IsEnum(VehicleType)
  vehicleType: VehicleType;

  @ApiProperty({ example: 'Toyota Camry', description: 'Vehicle model' })
  @IsNotEmpty()
  @IsString()
  vehicleModel: string;

  @ApiProperty({ example: 'ABC123', description: 'License plate number' })
  @IsNotEmpty()
  @IsString()
  licensePlate: string;

  @ApiPropertyOptional({ example: 'DL123456', description: 'Driver license number' })
  @IsOptional()
  @IsString()
  licenseNumber?: string;

  @ApiPropertyOptional({ example: '2025-12-31', description: 'License expiry date' })
  @IsOptional()
  @IsDateString()
  licenseExpiry?: string;

  @ApiPropertyOptional({ type: LocationDto, description: 'Current location coordinates' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => LocationDto)
  currentLocation?: LocationDto;

  @ApiPropertyOptional({ example: true, description: 'Driver availability status' })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}