import { Connection, Schema, Model, Types } from 'mongoose';

export interface IRefreshToken {
  userId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  revokedAt?: Date;
  replacedByTokenId?: Types.ObjectId;

  deviceInfo?: string;
  ipAddress?: string;
  userAgent?: string;

  createdAt: Date;
  updatedAt: Date;
}

const refreshTokenSchema = new Schema<IRefreshToken>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    tokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    revokedAt: {
      type: Date,
    },

    replacedByTokenId: {
      type: Schema.Types.ObjectId,
      ref: 'RefreshToken',
    },

    deviceInfo: {
      type: String,
      trim: true,
      maxlength: 255,
    },

    ipAddress: {
      type: String,
      trim: true,
      maxlength: 45,
    },

    userAgent: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
    collection: 'refresh_tokens',
  },
);

// Find all refresh-token sessions belonging to a user.
refreshTokenSchema.index({ userId: 1, createdAt: -1 });

// Find expired tokens when running cleanup jobs.
refreshTokenSchema.index({ expiresAt: 1 });

export const getRefreshTokenModel = (connection: Connection): Model<IRefreshToken> => {
  return (
    connection.models.RefreshToken ||
    connection.model<IRefreshToken>('RefreshToken', refreshTokenSchema)
  );
};
