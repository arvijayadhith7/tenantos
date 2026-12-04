import { Schema, type Document, type Model, type Types } from 'mongoose';
import type { MembershipStatus } from '@tenantos/shared-types';
import { getPlatformConnection } from '@/infrastructure/database/platform-connection.js';

export interface MembershipDocument extends Document {
  userId: Types.ObjectId;
  tenantId: Types.ObjectId;
  status: MembershipStatus;
  joinedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const MembershipSchema = new Schema<MembershipDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'PlatformUser', required: true },
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    status: {
      type: String,
      enum: ['active', 'invited', 'suspended'],
      default: 'active',
    },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'memberships' },
);

MembershipSchema.index({ userId: 1, tenantId: 1 }, { unique: true });

export function getMembershipModel(): Model<MembershipDocument> {
  const conn = getPlatformConnection();
  return (
    (conn.models['Membership'] as Model<MembershipDocument> | undefined) ??
    conn.model<MembershipDocument>('Membership', MembershipSchema)
  );
}
