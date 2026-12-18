import { Connection, Schema, Model, Types } from 'mongoose';

export type TenantDomainType = 'subdomain' | 'custom';

export type TenantDomainStatus = 'pending' | 'verified' | 'failed' | 'disabled';

export interface ITenantDomain {
  tenantId: Types.ObjectId;
  domain: string;
  type: TenantDomainType;
  status: TenantDomainStatus;
  isPrimary: boolean;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const tenantDomainSchema = new Schema<ITenantDomain>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
    },

    domain: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 253,
    },

    type: {
      type: String,
      enum: ['subdomain', 'custom'],
      required: true,
    },

    status: {
      type: String,
      enum: ['pending', 'verified', 'failed', 'disabled'],
      default: 'pending',
      required: true,
    },

    isPrimary: {
      type: Boolean,
      default: false,
    },

    verifiedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    collection: 'tenant_domains',
  },
);

// A domain must belong to only one tenant.
tenantDomainSchema.index({ domain: 1 }, { unique: true });

// Find domains belonging to a tenant.
tenantDomainSchema.index({ tenantId: 1, status: 1 });

// Only one primary domain per tenant.
tenantDomainSchema.index(
  { tenantId: 1, isPrimary: 1 },
  {
    unique: true,
    partialFilterExpression: { isPrimary: true },
  },
);

export const getTenantDomainModel = (
  connection: Connection
): Model<ITenantDomain> => {
  return (
    connection.models.TenantDomain ||
    connection.model<ITenantDomain>('TenantDomain', tenantDomainSchema)
  );
};
