import { Connection, Schema, Model, Types } from 'mongoose';

export type MembershipStatus = 'invited' | 'active' | 'suspended' | 'removed';

export interface IMembership {
  userId: Types.ObjectId;
  tenantId: Types.ObjectId;
  status: MembershipStatus;
  invitedBy?: Types.ObjectId;
  invitedAt?: Date;
  joinedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const membershipSchema = new Schema<IMembership>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
    },

    status: {
      type: String,
      enum: ['invited', 'active', 'suspended', 'removed'],
      default: 'invited',
      required: true,
    },

    invitedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },

    invitedAt: {
      type: Date,
      default: Date.now,
    },

    joinedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    collection: 'memberships',
  },
);

// One membership record per user per tenant.
membershipSchema.index({ userId: 1, tenantId: 1 }, { unique: true });

// Useful for finding members of a tenant by status.
membershipSchema.index({ tenantId: 1, status: 1 });

export const getMembershipModel = (
  connection: Connection
): Model<IMembership> => {
  return (
    connection.models.Membership || connection.model<IMembership>('Membership', membershipSchema)
  );
};
