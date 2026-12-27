import { Connection, Schema, Model, Types } from 'mongoose';

export type InvitationStatus = 'pending' | 'accepted' | 'expired' | 'revoked';

export interface IInvitation {
  tenantId: Types.ObjectId;
  email: string;
  invitedBy: Types.ObjectId;
  tokenHash: string;
  status: InvitationStatus;
  expiresAt: Date;
  acceptedAt?: Date;
  acceptedBy?: Types.ObjectId;
  revokedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const invitationSchema = new Schema<IInvitation>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
    },

    invitedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    tokenHash: {
      type: String,
      required: true,
      select: false,
    },

    status: {
      type: String,
      enum: ['pending', 'accepted', 'expired', 'revoked'],
      default: 'pending',
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    acceptedAt: {
      type: Date,
    },

    acceptedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },

    revokedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    collection: 'invitations',
  },
);

// Invitation tokens must be unique.
invitationSchema.index({ tokenHash: 1 }, { unique: true });

// Find invitations for a tenant by status.
invitationSchema.index({ tenantId: 1, status: 1 });

// Find pending invitations sent to an email address.
invitationSchema.index({ email: 1, status: 1 });

// Find expired or expiring invitations.
invitationSchema.index({ expiresAt: 1 });

export const getInvitationModel = (
  connection: Connection
): Model<IInvitation> => {
  return (
    connection.models.Invitation || connection.model<IInvitation>('Invitation', invitationSchema)
  );
};
