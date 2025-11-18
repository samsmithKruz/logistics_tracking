import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Driver, DriverDocument, DriverStatus } from './schemas/driver.schema';
import { User, UserRole } from '@/users/schemas/user.schema';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

@Injectable()
export class DriversService {
  constructor(
    @InjectModel(Driver.name) private driverModel: Model<DriverDocument>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  async create(createDriverDto: CreateDriverDto): Promise<DriverDocument> {
    // Check if user exists and is not already a driver
    const user = await this.userModel.findById(createDriverDto.userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existingDriver = await this.driverModel.findOne({ user: createDriverDto.userId });
    if (existingDriver) {
      throw new ConflictException('User is already registered as a driver');
    }

    // Update user role to driver
    await this.userModel.findByIdAndUpdate(createDriverDto.userId, { role: UserRole.DRIVER });

    const driver = new this.driverModel({
      ...createDriverDto,
      user: createDriverDto.userId,
    });

    return driver.save();
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    status?: DriverStatus,
    isAvailable?: boolean,
  ): Promise<{ drivers: DriverDocument[]; total: number }> {
    const query: any = {};
    
    if (status) query.status = status;
    if (isAvailable !== undefined) query.isAvailable = isAvailable;

    const skip = (page - 1) * limit;

    const [drivers, total] = await Promise.all([
      this.driverModel
        .find(query)
        .populate('user', 'name email phoneNumber')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.driverModel.countDocuments(query),
    ]);

    return { drivers, total };
  }

  async findOne(id: string): Promise<DriverDocument> {
    const driver = await this.driverModel
      .findById(id)
      .populate('user', 'name email phoneNumber address')
      .exec();

    if (!driver) {
      throw new NotFoundException('Driver not found');
    }

    return driver;
  }

  async findByUserId(userId: string): Promise<DriverDocument> {
    const driver = await this.driverModel
      .findOne({ user: userId })
      .populate('user', 'name email phoneNumber address')
      .exec();

    if (!driver) {
      throw new NotFoundException('Driver not found for this user');
    }

    return driver;
  }

  async update(id: string, updateDriverDto: UpdateDriverDto): Promise<DriverDocument> {
    const driver = await this.driverModel
      .findByIdAndUpdate(id, updateDriverDto, { new: true })
      .populate('user', 'name email phoneNumber')
      .exec();

    if (!driver) {
      throw new NotFoundException('Driver not found');
    }

    return driver;
  }

  async updateLocation(driverId: string, updateLocationDto: UpdateLocationDto): Promise<DriverDocument> {
    const driver = await this.driverModel
      .findByIdAndUpdate(
        driverId,
        {
          currentLocation: {
            latitude: updateLocationDto.latitude,
            longitude: updateLocationDto.longitude,
            lastUpdated: new Date(),
          },
        },
        { new: true },
      )
      .exec();

    if (!driver) {
      throw new NotFoundException('Driver not found');
    }

    return driver;
  }

  async updateStatus(id: string, status: DriverStatus, notes?: string): Promise<DriverDocument> {
    const updateData: any = { status };
    
    if (status === DriverStatus.SUSPENDED && notes) {
      updateData.suspendedReason = notes;
    }

    const driver = await this.driverModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .populate('user', 'name email phoneNumber')
      .exec();

    if (!driver) {
      throw new NotFoundException('Driver not found');
    }

    return driver;
  }

  async findNearbyDrivers(latitude: number, longitude: number, maxDistance: number = 5000): Promise<DriverDocument[]> {
    return this.driverModel
      .find({
        isAvailable: true,
        status: DriverStatus.VERIFIED,
        currentLocation: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [longitude, latitude],
            },
            $maxDistance: maxDistance, // in meters
          },
        },
      })
      .populate('user', 'name email phoneNumber')
      .limit(10)
      .exec();
  }
}