import { Schema, type Document, type Model } from 'mongoose';
import { getPlatformConnection } from '@/infrastructure/database/platform-connection.js';

export interface PlatformUserDocument extends Document {
  email: string;
  fullName: string;
  passwordHash: string;
  isPlatformAdmin: boolean;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const PlatformUserSchema = new Schema<PlatformUserDocument>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    isPlatformAdmin: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true, collection: 'platform_users' },
);

export function getPlatformUserModel(): Model<PlatformUserDocument> {
  const conn = getPlatformConnection();
  return (
    (conn.models['PlatformUser'] as Model<PlatformUserDocument> | undefined) ??
    conn.model<PlatformUserDocument>('PlatformUser', PlatformUserSchema)
  );
}
