import { logger } from '../../../infrastructure/logging/logger.js';
import { AppError } from '../../../utils/errors/app-error.js';
import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';

import { getUserModel } from '../../../models/platform/user.model.js';
import { getPasswordResetTokenModel } from '../../../models/platform/password-reset-token.model.js';
import {
  generatePasswordResetToken,
  hashPasswordResetToken,
} from '../utils/password-reset.util.js';

import { sendPasswordResetEmail } from './email.service.js';
import { getRefreshTokenModel } from '../../../models/platform/refresh-token.model.js';
import { hashPassword } from '../utils/password.util.js';

const PASSWORD_RESET_EXPIRY_MINUTES = 30;



export const forgotPassword = async (email: string): Promise<void> => {
  const connection = getPlatformConnection();

  const User = getUserModel(connection);
  const PasswordResetToken = getPasswordResetTokenModel(connection);

  const normalizedEmail = email.trim().toLowerCase();

  let resetToken: string | undefined;
  let resetTokenHash: string | undefined;
  let resetDetails: { email: string; name: string } | undefined;

  const session = await connection.startSession();

  try {
    await session.withTransaction(async () => {
      const user = await User.findOne({
        email: normalizedEmail,
        status: 'active',
        emailVerified: true,
      }).session(session);

      if (!user) {
        return;
      }

      const now = new Date();

      await PasswordResetToken.updateMany(
        {
          userId: user._id,
          usedAt: null,
          revokedAt: null,
        },
        {
          $set: { revokedAt: now },
        },
        { session },
      );

      const newResetToken = generatePasswordResetToken();
      const tokenHash = hashPasswordResetToken(newResetToken);

      const expiresAt = new Date(now.getTime() + PASSWORD_RESET_EXPIRY_MINUTES * 60 * 1000);

      await PasswordResetToken.create([{ userId: user._id, tokenHash, expiresAt }], { session });

      resetToken = newResetToken;
      resetTokenHash = tokenHash;

      resetDetails = {
        email: user.email,
        name: user.name,
      };
    });
  } finally {
    await session.endSession();
  }

  // Send email only after transaction commits and session closes.
  if (!resetToken || !resetTokenHash || !resetDetails) {
    return;
  }

  try {
    await sendPasswordResetEmail({
      email: resetDetails.email,
      name: resetDetails.name,
      resetToken,
    });
  } catch (error) {
    logger.error({ err: error }, 'Failed to send password reset email');

    try {
      await PasswordResetToken.updateOne(
        {
          tokenHash: resetTokenHash,
          usedAt: null,
          revokedAt: null,
        },
        {
          $set: { revokedAt: new Date() },
        },
      );
    } catch (revokeError) {
      logger.error(
        { err: revokeError },
        'Failed to revoke password reset token after email delivery failure',
      );
    }
  }
};


export const resetPassword = async (token: string, newPassword: string): Promise<void> => {
  const connection = getPlatformConnection();

  const User = getUserModel(connection);
  const PasswordResetToken = getPasswordResetTokenModel(connection);
  const RefreshToken = getRefreshTokenModel(connection);

  const tokenHash = hashPasswordResetToken(token);

  // 1. Check token validity before performing expensive password hashing.
  const existingToken = await PasswordResetToken.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
    usedAt: null,
    revokedAt: null,
  })
    .select('_id')
    .lean();

  if (!existingToken) {
    throw new AppError('Invalid or expired password reset link.', 400);
  }

  // 2. Hash the new password only after the token passes validation.
  const passwordHash = await hashPassword(newPassword);

  const session = await connection.startSession();

  try {
    await session.withTransaction(async () => {
      const now = new Date();

      // 3. Atomically consume the reset token.
      const resetToken = await PasswordResetToken.findOneAndUpdate(
        {
          _id: existingToken._id,
          tokenHash,
          expiresAt: { $gt: now },
          usedAt: null,
          revokedAt: null,
        },
        {
          $set: { usedAt: now },
        },
        {
          new: true,
          session,
        },
      );

      if (!resetToken) {
        throw new AppError('Invalid or expired password reset link.', 400);
      }

      // 4. Update the user's password.
      const user = await User.findOneAndUpdate(
        {
          _id: resetToken.userId,
          status: 'active',
          emailVerified: true,
          authProviders: {
            $elemMatch: { provider: 'password' },
          },
        },
        {
          $set: { passwordHash },
        },
        {
          new: true,
          session,
        },
      );

      if (!user) {
        throw new AppError('Unable to reset password for this account.', 400);
      }

      // 5. Revoke all existing refresh-token sessions.
      await RefreshToken.updateMany(
        {
          userId: user._id,
          revokedAt: null,
        },
        {
          $set: { revokedAt: now },
        },
        { session },
      );

      // 6. Revoke other unused password-reset tokens.
      await PasswordResetToken.updateMany(
        {
          userId: user._id,
          _id: { $ne: resetToken._id },
          usedAt: null,
          revokedAt: null,
        },
        {
          $set: { revokedAt: now },
        },
        { session },
      );
    });
  } finally {
    await session.endSession();
  }
};
