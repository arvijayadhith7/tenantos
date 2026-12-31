import { Connection, Model, Schema, Types } from 'mongoose';

export interface ITenantUserProfile {
  userId: Types.ObjectId;
  name?: string;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const tenantUserProfileSchema = new Schema<ITenantUserProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    name: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    avatarUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
    },
  },
  {
    timestamps: true,
    collection: 'tenant_user_profiles',
  },
);

tenantUserProfileSchema.index({ userId: 1 }, { unique: true });

export const getTenantUserProfileModel = (connection: Connection): Model<ITenantUserProfile> => {
  return (
    (connection.models.TenantUserProfile as Model<ITenantUserProfile> | undefined) ||
    connection.model<ITenantUserProfile>('TenantUserProfile', tenantUserProfileSchema)
  );
};
