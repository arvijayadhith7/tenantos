import { Schema, type Document, type Model, type Types } from 'mongoose';
import { getPlatformConnection } from '@/infrastructure/database/platform-connection.js';

/**
 * Maps a tenant to its isolated MongoDB database name and a secret reference key.
 * Raw database passwords or connection strings with credentials MUST NEVER be stored here.
 */
export interface TenantRegistryDocument extends Document {
  tenantId: Types.ObjectId;
  databaseName: string;
  secretRef: string;
  isolationMode: 'database_per_tenant';
  provisionedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const TenantRegistrySchema = new Schema<TenantRegistryDocument>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, unique: true },
    databaseName: { type: String, required: true, unique: true, trim: true },
    secretRef: { type: String, required: true, trim: true },
    isolationMode: { type: String, enum: ['database_per_tenant'], default: 'database_per_tenant' },
    provisionedAt: { type: Date },
  },
  { timestamps: true, collection: 'tenant_registry' },
);

export function getTenantRegistryModel(): Model<TenantRegistryDocument> {
  const conn = getPlatformConnection();
  return (
    (conn.models['TenantRegistry'] as Model<TenantRegistryDocument> | undefined) ??
    conn.model<TenantRegistryDocument>('TenantRegistry', TenantRegistrySchema)
  );
}
