import { Types } from 'mongoose';

import { config } from '../../../config/config.js';
import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';
import { getRefreshTokenModel } from '../../../models/platform/refresh-token.model.js';
import { getUserModel } from '../../../models/platform/user.model.js';
import { AppError } from '../../../utils/errors/app-error.js';

import type { AuthTokens, AuthTokenPayload } from '../types/auth.types.js';

import { hashRefreshToken } from '../utils/refresh-token.util.js';

import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.util.js';

interface CreateRefreshTokenInput {
  userId: string;
  email: string;
  deviceInfo?: string;
  ipAddress?: string;
  userAgent?: string;
}

interface RevokeRefreshTokenInput {
  refreshToken: string;
}

interface RotateRefreshTokenInput {
  refreshToken: string;
  deviceInfo?: string;
  ipAddress?: string;
  userAgent?: string;
}

// Convert configured JWT duration into milliseconds.

const getDurationInMilliseconds = (duration: string): number => {
  const match = /^(\d+)([smhd])$/.exec(duration);

  if (!match) {
    throw new Error('Invalid JWT refresh-token expiration format.');
  }

  const value = Number(match[1]);
  const unit = match[2];

  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error('Invalid JWT refresh-token expiration value.');
  }

  const milliseconds = value * multipliers[unit];

  if (!Number.isSafeInteger(milliseconds)) {
    throw new Error('JWT refresh-token expiration is too large.');
  }

  return milliseconds;
};


// Create and store a refresh-token session.
export const createRefreshTokenSession = async (
  input: CreateRefreshTokenInput,
): Promise<string> => {
  const connection = getPlatformConnection();

  const User = getUserModel(connection);
  const RefreshToken = getRefreshTokenModel(connection);

  if (!Types.ObjectId.isValid(input.userId)) {
    throw new AppError('Invalid user account.', 400);
  }

  const userId = new Types.ObjectId(input.userId);

  const refreshToken = await generateRefreshToken(input.userId, input.email);

  const tokenHash = hashRefreshToken(refreshToken);

  const now = new Date();

  const expiresAt = new Date(
    now.getTime() + getDurationInMilliseconds(config.JWT_REFRESH_EXPIRES_IN),
  );

  const session = await connection.startSession();

  try {
    await session.withTransaction(async () => {
      // Confirm that the account is still active.
      const user = await User.findOne({
        _id: userId,
        email: input.email,
        status: 'active',
        emailVerified: true,
      }).session(session);

      if (!user) {
        throw new AppError('Account is not active.', 403);
      }

      await RefreshToken.create(
        [
          {
            userId,
            tokenHash,
            expiresAt,
            deviceInfo: input.deviceInfo,
            ipAddress: input.ipAddress,
            userAgent: input.userAgent,
          },
        ],
        { session },
      );
    });
  } finally {
    await session.endSession();
  }

  return refreshToken;
};

// Rotate an existing refresh-token session.
export const rotateRefreshToken = async (input: RotateRefreshTokenInput): Promise<AuthTokens> => {
  const connection = getPlatformConnection();

  const RefreshToken = getRefreshTokenModel(connection);
  const User = getUserModel(connection);

  // 1. Verify the refresh JWT.
  let payload: AuthTokenPayload;

  try {
    payload = await verifyRefreshToken(input.refreshToken);
  } catch {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  // 2. Validate the user ID.
  if (!Types.ObjectId.isValid(payload.sub)) {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  const userId = new Types.ObjectId(payload.sub);

  // 3. Hash the submitted refresh token.
  const tokenHash = hashRefreshToken(input.refreshToken);

  const now = new Date();

  // Generate the replacement token pair before the transaction.
  // Keeping these values stable also helps if the transaction retries.
  const accessToken = await generateAccessToken(payload.sub, payload.email);

  const newRefreshToken = await generateRefreshToken(payload.sub, payload.email);

  const newTokenHash = hashRefreshToken(newRefreshToken);

  const expiresAt = new Date(
    now.getTime() + getDurationInMilliseconds(config.JWT_REFRESH_EXPIRES_IN),
  );

  const session = await connection.startSession();

  try {
    await session.withTransaction(async () => {
      // 4. Check whether the account is still active.
      const user = await User.findOne({
        _id: userId,
        status: 'active',
        emailVerified: true,
      }).session(session);

      if (!user) {
        throw new AppError('Account is not active.', 403);
      }

      // Ensure the email in the JWT matches the database email.
      if (user.email !== payload.email) {
        throw new AppError('Invalid or expired refresh token.', 401);
      }

      // 5. Atomically consume the existing refresh-token session.
      const oldSession = await RefreshToken.findOneAndUpdate(
        {
          tokenHash,
          userId,
          revokedAt: null,
          expiresAt: { $gt: now },
        },
        {
          $set: {
            revokedAt: now,
          },
        },
        {
          new: true,
          session,
        },
      );

      if (!oldSession) {
        throw new AppError('Invalid or expired refresh token.', 401);
      }

      // 6. Create the replacement session.
      const [newSession] = await RefreshToken.create(
        [
          {
            userId,
            tokenHash: newTokenHash,
            expiresAt,
            deviceInfo: input.deviceInfo ?? oldSession.deviceInfo,
            ipAddress: input.ipAddress ?? oldSession.ipAddress,
            userAgent: input.userAgent ?? oldSession.userAgent,
          },
        ],
        { session },
      );

      // 7. Link the old session to its replacement.
      await RefreshToken.updateOne(
        {
          _id: oldSession._id,
          tokenHash,
          revokedAt: now,
        },
        {
          $set: {
            replacedByTokenId: newSession._id,
          },
        },
        { session },
      );
    });

    // 8. Return the new token pair after transaction commit.
    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  } finally {
    await session.endSession();
  }
};

// Revoke an existing refresh-token session during logout.
export const revokeRefreshToken = async (input: RevokeRefreshTokenInput): Promise<void> => {
  const connection = getPlatformConnection();

  const RefreshToken = getRefreshTokenModel(connection);

  let payload: AuthTokenPayload;

  try {
    payload = await verifyRefreshToken(input.refreshToken);
  } catch {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  if (!Types.ObjectId.isValid(payload.sub)) {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  const tokenHash = hashRefreshToken(input.refreshToken);

  const now = new Date();

  // Atomically revoke the active refresh-token session.
  const revokedSession = await RefreshToken.findOneAndUpdate(
    {
      tokenHash,
      userId: new Types.ObjectId(payload.sub),
      revokedAt: null,
      expiresAt: { $gt: now },
    },
    {
      $set: {
        revokedAt: now,
      },
    },
    {
      new: true,
    },
  );

  if (!revokedSession) {
    throw new AppError('Invalid or expired refresh token.', 401);
  }
};
