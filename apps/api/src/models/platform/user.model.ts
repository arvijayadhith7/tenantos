import { Connection, Schema, Model } from 'mongoose';

export type UserStatus = 'pending_verification' | 'active' | 'suspended' | 'deactivated';

export type AuthProviderType = 'password' | 'google';

export interface IUser {
  name: string;
  email: string;
  passwordHash?: string;

  authProviders: {
    provider: AuthProviderType;
    providerUserId?: string;
    linkedAt: Date;
  }[];

  status: UserStatus;
  emailVerified: boolean;
  emailVerifiedAt?: Date;
  avatarUrl?: string;
  lastLoginAt?: Date;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
    },

    passwordHash: {
      type: String,
      select: false,
    },

    authProviders: [
      {
        provider: {
          type: String,
          enum: ['password', 'google'],
          required: true,
        },

        providerUserId: {
          type: String,
        },

        linkedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    status: {
      type: String,
      enum: ['pending_verification', 'active', 'suspended', 'deactivated'],
      default: 'pending_verification',
    },

    emailVerified: {
      type: Boolean,
      default: false,
    },

    emailVerifiedAt: Date,

    avatarUrl: String,

    lastLoginAt: Date,

    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'users',
  },
);

userSchema.index({ email: 1 }, { unique: true });

export const getUserModel = (
  connection: Connection
): Model<IUser> => {
  return connection.models.User || connection.model<IUser>('User', userSchema);
};
