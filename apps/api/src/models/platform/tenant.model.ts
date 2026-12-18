import { Connection, Schema, Model, Types } from 'mongoose';

export type TenantStatus = 'provisioning' | 'active' | 'suspended' | 'deactivated';

export interface ITenant {
  name: string;
  slug: string;
  status: TenantStatus;
  planId?: Types.ObjectId;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const tenantSchema = new Schema<ITenant>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Please enter a valid tenant slug'],
      minlength: 3,
      maxlength: 63,
    },

    status: {
      type: String,
      enum: ['provisioning', 'active', 'suspended', 'deactivated'],
      default: 'provisioning',
      required: true,
    },

    planId: {
      type: Schema.Types.ObjectId,
      ref: 'Plan',
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'tenants',
  },
);

tenantSchema.index({ slug: 1 }, { unique: true });

export const getTenantModel = (
  connection: Connection
): Model<ITenant> => {
  return connection.models.Tenant || connection.model<ITenant>('Tenant', tenantSchema);
};
