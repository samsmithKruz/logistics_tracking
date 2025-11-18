import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Query, 
  UseGuards, 
  HttpStatus,
  HttpCode,
  ParseIntPipe,
  DefaultValuePipe,
  NotFoundException,
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBearerAuth, 
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { DriversService } from './drivers.service';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { UserDocument, UserRole } from '@/users/schemas/user.schema';
import { DriverStatus } from './schemas/driver.schema';
import { ApiResponseDto } from '@/common/dto/api-response.dto';

@ApiTags('Drivers')
@ApiBearerAuth('JWT-auth')
@Controller('drivers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new driver profile' })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'Driver profile created successfully',
    type: ApiResponseDto,
  })
  @ApiResponse({ 
    status: HttpStatus.CONFLICT, 
    description: 'User is already a driver',
    type: ApiResponseDto,
  })
  @ApiResponse({ 
    status: HttpStatus.NOT_FOUND, 
    description: 'User not found',
    type: ApiResponseDto,
  })
  async create(
    @Body() createDriverDto: CreateDriverDto,
  ) {
    // For now, users can register themselves as drivers
    // In production, you might want admin approval
    const driver = await this.driversService.create(createDriverDto);
    return driver;
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  @ApiOperation({ summary: 'Get all drivers with pagination and filtering' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'status', required: false, enum: DriverStatus })
  @ApiQuery({ name: 'isAvailable', required: false, type: Boolean })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Drivers retrieved successfully',
    type: ApiResponseDto,
  })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('status') status?: DriverStatus,
    @Query('isAvailable') isAvailable?: boolean,
  ) {
    const { drivers, total } = await this.driversService.findAll(
      page,
      limit,
      status,
      isAvailable !== undefined ? isAvailable === true : undefined,
    );

    return {
      drivers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  @Get('me')
  @Roles(UserRole.DRIVER)
  @ApiOperation({ summary: 'Get current driver profile' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Driver profile retrieved successfully',
    type: ApiResponseDto,
  })
  @ApiResponse({ 
    status: HttpStatus.NOT_FOUND, 
    description: 'Driver profile not found',
    type: ApiResponseDto,
  })
  async getMyProfile(@CurrentUser() user: UserDocument) {
    const driver = await this.driversService.findByUserId(user._id.toString());
    return driver;
  }

  @Get('nearby')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER, UserRole.CUSTOMER)
  @ApiOperation({ summary: 'Find nearby available drivers' })
  @ApiQuery({ name: 'lat', required: true, type: Number, example: 40.7128 })
  @ApiQuery({ name: 'lng', required: true, type: Number, example: -74.0060 })
  @ApiQuery({ name: 'maxDistance', required: false, type: Number, example: 5000 })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Nearby drivers retrieved successfully',
    type: ApiResponseDto,
  })
  async findNearby(
    @Query('lat') lat: number,
    @Query('lng') lng: number,
    @Query('maxDistance') maxDistance: number = 5000,
  ) {
    const drivers = await this.driversService.findNearbyDrivers(
      parseFloat(lat as any),
      parseFloat(lng as any),
      maxDistance,
    );
    return { drivers };
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  @ApiOperation({ summary: 'Get driver by ID' })
  @ApiParam({ name: 'id', description: 'Driver ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Driver retrieved successfully',
    type: ApiResponseDto,
  })
  @ApiResponse({ 
    status: HttpStatus.NOT_FOUND, 
    description: 'Driver not found',
    type: ApiResponseDto,
  })
  async findOne(@Param('id') id: string) {
    const driver = await this.driversService.findOne(id);
    return driver;
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  @ApiOperation({ summary: 'Update driver profile' })
  @ApiParam({ name: 'id', description: 'Driver ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Driver updated successfully',
    type: ApiResponseDto,
  })
  @ApiResponse({ 
    status: HttpStatus.NOT_FOUND, 
    description: 'Driver not found',
    type: ApiResponseDto,
  })
  async update(
    @Param('id') id: string,
    @Body() updateDriverDto: UpdateDriverDto,
  ) {
    const driver = await this.driversService.update(id, updateDriverDto);
    return driver;
  }

  @Patch(':id/location')
  @Roles(UserRole.DRIVER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update driver current location' })
  @ApiParam({ name: 'id', description: 'Driver ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Location updated successfully',
    type: ApiResponseDto,
  })
  @ApiResponse({ 
    status: HttpStatus.NOT_FOUND, 
    description: 'Driver not found',
    type: ApiResponseDto,
  })
  async updateLocation(
    @Param('id') id: string,
    @Body() updateLocationDto: UpdateLocationDto,
    @CurrentUser() user: UserDocument,
  ) {
    // Security check: ensure driver can only update their own location
    const driver = await this.driversService.findByUserId(user._id.toString());
    if (driver._id.toString() !== id) {
      throw new NotFoundException('Driver not found');
    }

    const updatedDriver = await this.driversService.updateLocation(id, updateLocationDto);
    return updatedDriver;
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  @ApiOperation({ summary: 'Update driver status (admin only)' })
  @ApiParam({ name: 'id', description: 'Driver ID' })
  @ApiQuery({ name: 'status', required: true, enum: DriverStatus })
  @ApiQuery({ name: 'notes', required: false, type: String })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Driver status updated successfully',
    type: ApiResponseDto,
  })
  @ApiResponse({ 
    status: HttpStatus.NOT_FOUND, 
    description: 'Driver not found',
    type: ApiResponseDto,
  })
  async updateStatus(
    @Param('id') id: string,
    @Query('status') status: DriverStatus,
    @Query('notes') notes?: string,
  ) {
    const driver = await this.driversService.updateStatus(id, status, notes);
    return driver;
  }

  @Patch('me/availability')
  @Roles(UserRole.DRIVER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Toggle driver availability' })
  @ApiQuery({ name: 'available', required: true, type: Boolean })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Availability updated successfully',
    type: ApiResponseDto,
  })
  @ApiResponse({ 
    status: HttpStatus.NOT_FOUND, 
    description: 'Driver not found',
    type: ApiResponseDto,
  })
  async toggleAvailability(
    @Query('available') available: boolean,
    @CurrentUser() user: UserDocument,
  ) {
    const driver = await this.driversService.findByUserId(user._id.toString());
    const updatedDriver = await this.driversService.update(
      driver._id.toString(), 
      { isAvailable: available === true }
    );
    return updatedDriver;
  }
}