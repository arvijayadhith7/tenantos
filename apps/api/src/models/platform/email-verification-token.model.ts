import { Connection, Schema, Model, Types } from 'mongoose';

export interface IEmailVerificationToken {
  userId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  usedAt?: Date;
  revokedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const emailVerificationTokenSchema = new Schema<IEmailVerificationToken>(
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
    collection: 'email_verification_tokens',
  },
);

// Find verification tokens belonging to a user.
emailVerificationTokenSchema.index({
  userId: 1,
  createdAt: -1,
});

// Find expired tokens for cleanup jobs.
emailVerificationTokenSchema.index({
  expiresAt: 1,
});

export const getEmailVerificationTokenModel = (
  connection: Connection,
): Model<IEmailVerificationToken> => {
  return (
    connection.models.EmailVerificationToken ||
    connection.model<IEmailVerificationToken>(
      'EmailVerificationToken',
      emailVerificationTokenSchema,
    )
  );
};
