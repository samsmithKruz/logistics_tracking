import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from '@/users/schemas/user.schema';

export type DriverDocument = Driver & Document;

export enum DriverStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  SUSPENDED = 'suspended',
  OFFLINE = 'offline',
  ONLINE = 'online',
}

export enum VehicleType {
  BIKE = 'bike',
  CAR = 'car',
  TRUCK = 'truck',
  VAN = 'van',
}

// Create a separate schema for documents
@Schema({ _id: false })
export class DriverDocuments {
  @Prop()
  licenseFront?: string;

  @Prop()
  licenseBack?: string;

  @Prop()
  vehicleRegistration?: string;

  @Prop()
  insurance?: string;
}

// Create a separate schema for location
@Schema({ _id: false })
export class DriverLocation {
  @Prop({ type: Number, default: 0 })
  latitude: number;

  @Prop({ type: Number, default: 0 })
  longitude: number;

  @Prop({ type: Date, default: Date.now })
  lastUpdated: Date;
}

@Schema({
  timestamps: true,
  toJSON: {
    transform: (doc, ret) => {
      const {_id, __v, ...rest} = ret;
      return rest;
    },
  },
})
export class Driver {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  user: User;

  @Prop({
    type: String,
    enum: DriverStatus,
    default: DriverStatus.PENDING,
  })
  status: DriverStatus;

  @Prop({
    type: String,
    enum: VehicleType,
    required: true,
  })
  vehicleType: VehicleType;

  @Prop({ type: String, required: true })
  vehicleModel: string;

  @Prop({ type: String, required: true })
  licensePlate: string;

  @Prop({ type: String })
  licenseNumber?: string;

  @Prop({ type: Date })
  licenseExpiry?: Date;

  @Prop({ type: DriverLocation })
  currentLocation?: DriverLocation;

  @Prop({ type: Boolean, default: false })
  isAvailable: boolean;

  @Prop({ type: Number, default: 0 })
  totalDeliveries: number;

  @Prop({ type: Number, default: 0 })
  rating: number;

  @Prop({ type: Number, default: 0 })
  totalRatings: number;

  @Prop({ type: DriverDocuments })
  documents?: DriverDocuments;

  @Prop({ type: String })
  verificationNotes?: string;

  @Prop({ type: String })
  suspendedReason?: string;

  @Prop({ type: Date })
  suspendedUntil?: Date;
}

export const DriverSchema = SchemaFactory.createForClass(Driver);

// Index for geospatial queries
DriverSchema.index({ 'currentLocation': '2dsphere' });
// DriverSchema.index({ user: 1 });
DriverSchema.index({ status: 1 });
DriverSchema.index({ isAvailable: 1 });