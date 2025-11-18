import { ApiProperty } from '@nestjs/swagger';

export class ErrorDetailDto {
  @ApiProperty({ description: 'Error domain/category', example: 'auth' })
  domain: string;

  @ApiProperty({ description: 'Detailed error message', example: 'Authentication error occurred because token is expired' })
  message: string;

  @ApiProperty({ description: 'Error reason code', example: 'TOKEN_EXPIRED', required: false })
  reason?: string;
}

export class ApiResponseDto<T> {
  @ApiProperty({ description: 'Response message', example: 'Success' })
  message: string;

  @ApiProperty({ description: 'Response data', nullable: true })
  data: T | null;

  @ApiProperty({ description: 'HTTP status code', example: 200 })
  statusCode: number;

  @ApiProperty({ 
    description: 'Error details', 
    type: ErrorDetailDto,
    nullable: true,
    required: false 
  })
  error: ErrorDetailDto | null;

  constructor(partial: Partial<ApiResponseDto<T>>) {
    Object.assign(this, partial);
  }
}