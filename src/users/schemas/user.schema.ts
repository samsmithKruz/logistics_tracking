import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

export enum UserRole {
  ADMIN = 'admin',
  DISPATCHER = 'dispatcher',
  CUSTOMER = 'customer',
  DRIVER = 'driver',
}

// Create interface for the transformed return type
interface UserTransformed {
  _id: any;
  name: string;
  email: string;
  role: UserRole;
  isEmailVerified: boolean;
  phoneNumber?: string;
  address?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

@Schema({
  timestamps: true,
})
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({
    type: String,
    enum: UserRole,
    default: UserRole.CUSTOMER,
  })
  role: UserRole;

  @Prop({ default: false })
  isEmailVerified: boolean;

  @Prop()
  phoneNumber?: string;

  @Prop()
  address?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Add the transform as a method instead of inline
UserSchema.methods.toJSON = function (): UserTransformed {
  const user = this.toObject();
  delete (user as any).password;
  return user as UserTransformed;
};

// Add index for better query performance
// UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });