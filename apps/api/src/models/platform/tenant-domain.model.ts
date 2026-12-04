import { Schema, type Document, type Model, type Types } from 'mongoose';
import { getPlatformConnection } from '@/infrastructure/database/platform-connection.js';

export interface TenantDomainDocument extends Document {
  tenantId: Types.ObjectId;
  domain: string;
  isPrimary: boolean;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const TenantDomainSchema = new Schema<TenantDomainDocument>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    domain: { type: String, required: true, unique: true, lowercase: true, trim: true },
    isPrimary: { type: Boolean, default: false },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'tenant_domains' },
);

export function getTenantDomainModel(): Model<TenantDomainDocument> {
  const conn = getPlatformConnection();
  return (
    (conn.models['TenantDomain'] as Model<TenantDomainDocument> | undefined) ??
    conn.model<TenantDomainDocument>('TenantDomain', TenantDomainSchema)
  );
}
