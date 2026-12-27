import { Connection, Schema, Model, Types } from 'mongoose';

export interface IPasswordResetToken {
  userId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  usedAt?: Date;
  revokedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const passwordResetTokenSchema = new Schema<IPasswordResetToken>(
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

    usedAt: {
      type: Date,
    },

    revokedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    collection: 'password_reset_tokens',
  },
);

// Find password reset tokens belonging to a user.
passwordResetTokenSchema.index({
  userId: 1,
  createdAt: -1,
});

// Find expired tokens for cleanup jobs.
passwordResetTokenSchema.index({
  expiresAt: 1,
});

export const getPasswordResetTokenModel = (
  connection: Connection
): Model<IPasswordResetToken> => {
  return (
    connection.models.PasswordResetToken ||
    connection.model<IPasswordResetToken>('PasswordResetToken', passwordResetTokenSchema)
  );
};
