import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';

import { getUserModel } from '../../../models/platform/user.model.js';
import { getRefreshTokenModel } from '../../../models/platform/refresh-token.model.js';
import { getEmailVerificationTokenModel } from '../../../models/platform/email-verification-token.model.js';
import { getPasswordResetTokenModel } from '../../../models/platform/password-reset-token.model.js';

import { AppError } from '../../../utils/errors/app-error.js';
import { comparePassword } from '../utils/password.util.js';

export const deleteAccount = async (userId: string, password: string): Promise<void> => {
  const connection = getPlatformConnection();

  const User = getUserModel(connection);
  const RefreshToken = getRefreshTokenModel(connection);
  const EmailVerificationToken = getEmailVerificationTokenModel(connection);
  const PasswordResetToken = getPasswordResetTokenModel(connection);

  // Fetch the active user and explicitly include passwordHash.
  const user = await User.findOne({
    _id: userId,
    status: 'active',
    emailVerified: true,
  }).select('+passwordHash');

  if (!user) {
    throw new AppError('Account not found or is not active.', 404);
  }

  // Only password-based accounts can use password confirmation.
  const hasPasswordProvider = user.authProviders.some(
    (provider) => provider.provider === 'password',
  );

  if (!hasPasswordProvider || !user.passwordHash) {
    throw new AppError('Password confirmation is not available for this account.', 400);
  }

  // Verify the current password.
  const isPasswordValid = await comparePassword(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError('Current password is incorrect.', 400);
  }

  const session = await connection.startSession();

  try {
    await session.withTransaction(async () => {
      const now = new Date();

      // Deactivate the account and record its deletion date.
      const deletedUser = await User.findOneAndUpdate(
        {
          _id: user._id,
          status: 'active',
          emailVerified: true,
          passwordHash: user.passwordHash,
        },
        {
          $set: {
            status: 'deactivated',
            deletedAt: now,
          },
        },
        {
          new: true,
          session,
        },
      );

      if (!deletedUser) {
        throw new AppError('Account could not be deleted. Please try again.', 409);
      }

      // Revoke all active refresh-token sessions.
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

      // Revoke unused email-verification tokens.
      await EmailVerificationToken.updateMany(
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

      // Revoke unused password-reset tokens.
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
    });
  } finally {
    await session.endSession();
  }
};
