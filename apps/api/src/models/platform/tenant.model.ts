import { Schema, type Document, type Model, type Types } from 'mongoose';
import type { PlanTier, TenantStatus } from '@tenantos/shared-types';
import { getPlatformConnection } from '@/infrastructure/database/platform-connection.js';

export interface TenantDocument extends Document {
  name: string;
  slug: string;
  status: TenantStatus;
  plan: PlanTier;
  ownerId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export const TenantSchema = new Schema<TenantDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    status: {
      type: String,
      enum: ['provisioning', 'active', 'suspended', 'archived'],
      default: 'provisioning',
    },
    plan: {
      type: String,
      enum: ['starter', 'growth', 'enterprise'],
      default: 'starter',
    },
    ownerId: { type: Schema.Types.ObjectId, ref: 'PlatformUser', required: true },
  },
  { timestamps: true, collection: 'tenants' },
);

export function getTenantModel(): Model<TenantDocument> {
  const conn = getPlatformConnection();
  return (
    (conn.models['Tenant'] as Model<TenantDocument> | undefined) ??
    conn.model<TenantDocument>('Tenant', TenantSchema)
  );
}
