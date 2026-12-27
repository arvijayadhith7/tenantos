import { Connection, Schema, Model, Types } from 'mongoose';

export type TenantRegistryStatus = 'provisioning' | 'active' | 'suspended' | 'failed';

export interface ITenantRegistry {
  tenantId: Types.ObjectId;
  databaseName: string;
  connectionSecretRef: string;
  status: TenantRegistryStatus;
  provisionedAt?: Date;
  lastConnectedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const tenantRegistrySchema = new Schema<ITenantRegistry>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
    },

    databaseName: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
      match: [/^tenantos_t_[a-f0-9]+$/, 'Invalid tenant database name'],
    },

    connectionSecretRef: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 255,
    },

    status: {
      type: String,
      enum: ['provisioning', 'active', 'suspended', 'failed'],
      default: 'provisioning',
      required: true,
    },

    provisionedAt: {
      type: Date,
    },

    lastConnectedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    collection: 'tenant_registry',
  },
);

// One registry record per tenant.
tenantRegistrySchema.index({ tenantId: 1 }, { unique: true });

// Database names must also be unique.
tenantRegistrySchema.index({ databaseName: 1 }, { unique: true });

export const getTenantRegistryModel = (
  connection: Connection
): Model<ITenantRegistry> => {
  return (
    connection.models.TenantRegistry ||
    connection.model<ITenantRegistry>('TenantRegistry', tenantRegistrySchema)
  );
};
