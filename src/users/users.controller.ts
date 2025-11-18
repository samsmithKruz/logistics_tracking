import { Controller, Get, HttpStatus, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { UserDocument, UserRole } from './schemas/user.schema';
import { ApiResponseDto } from '@/common/dto/api-response.dto';

@ApiTags('Users')
@ApiBearerAuth('JWT-auth')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns current user data',
    type: ApiResponseDto,
  })
  getCurrentUser(@CurrentUser() user: UserDocument) {
    return user;
  }

  @Get('profile')
  @ApiOperation({ summary: 'Get user profile' })
  @ApiResponse({
    status: 200,
    description: 'Returns user profile',
    type: ApiResponseDto,
  })
  getProfile(@CurrentUser() user: UserDocument) {
    return {
      message: 'This is a protected profile route',
      user: user,
    };
  }

  @Get('admin-only')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Admin only endpoint' })
  @ApiResponse({
    status: 200,
    description: 'Returns admin data',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
    type: ApiResponseDto,
  })
  adminOnly(@CurrentUser() user: UserDocument) {
    return {
      message: 'This route is accessible only to admins',
      user: user,
    };
  }

  @Get('management')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  @ApiOperation({ summary: 'Management dashboard' })
  @ApiResponse({
    status: 200,
    description: 'Returns management data',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Management access required',
    type: ApiResponseDto,
  })
  managementDashboard(@CurrentUser() user: UserDocument) {
    return {
      message: 'Welcome to management dashboard',
      user: user,
    };
  }

  @Get('driver-info')
  @Roles(UserRole.DRIVER)
  @ApiOperation({ summary: 'Driver information' })
  @ApiResponse({
    status: 200,
    description: 'Returns driver data',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Driver access required',
    type: ApiResponseDto,
  })
  driverInfo(@CurrentUser() user: UserDocument) {
    return {
      message: 'Driver specific information',
      user: user,
    };
  }
}
