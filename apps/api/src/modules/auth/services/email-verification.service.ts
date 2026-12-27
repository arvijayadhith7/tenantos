import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';
import { logger } from '../../../infrastructure/logging/logger.js';
import { AppError } from '../../../utils/errors/app-error.js';

import { getEmailVerificationTokenModel } from '../../../models/platform/email-verification-token.model.js';
import { getUserModel } from '../../../models/platform/user.model.js';

import {
  generateEmailVerificationToken,
  hashEmailVerificationToken,
} from '../utils/email-verification.util.js';

import { sendVerificationEmail } from './email.service.js';

const EMAIL_VERIFICATION_EXPIRY_HOURS = 24;

export interface VerifyEmailResult {
  userId: string;
  email: string;
}

export const verifyEmail = async (token: string): Promise<VerifyEmailResult> => {
  const connection = getPlatformConnection();

  const User = getUserModel(connection);
  const EmailVerificationToken = getEmailVerificationTokenModel(connection);

  const tokenHash = hashEmailVerificationToken(token);
  const session = await connection.startSession();

  let result: VerifyEmailResult | undefined;

  try {
    await session.withTransaction(async () => {
      const now = new Date();

      // Atomically consume the valid verification token.
      const verificationToken = await EmailVerificationToken.findOneAndUpdate(
        {
          tokenHash,
          expiresAt: { $gt: now },
          usedAt: null,
          revokedAt: null,
        },
        {
          $set: {
            usedAt: now,
          },
        },
        {
          new: true,
          session,
        },
      );

      if (!verificationToken) {
        throw new AppError('Invalid or expired email verification token.', 400);
      }

      // Activate the user account.
      const user = await User.findOneAndUpdate(
        {
          _id: verificationToken.userId,
          status: 'pending_verification',
          emailVerified: false,
        },
        {
          $set: {
            emailVerified: true,
            emailVerifiedAt: now,
            status: 'active',
          },
        },
        {
          new: true,
          session,
        },
      );

      if (!user) {
        throw new AppError('Unable to verify this email address.', 400);
      }

      result = {
        userId: user._id.toString(),
        email: user.email,
      };
    });

    if (!result) {
      throw new AppError('Email verification failed.', 500);
    }

    return result;
  } finally {
    await session.endSession();
  }
};


export const resendVerificationEmail = async (email: string): Promise<void> => {
  const connection = getPlatformConnection();

  const User = getUserModel(connection);
  const EmailVerificationToken = getEmailVerificationTokenModel(connection);

  const normalizedEmail = email.trim().toLowerCase();

  let pendingVerificationToken: string | undefined;
  let pendingVerificationTokenHash: string | undefined;

  let verificationDetails: { userId: string; email: string; name: string } | undefined;

  const session = await connection.startSession();

  try {
    await session.withTransaction(async () => {
      const user = await User.findOne({
        email: normalizedEmail,
        status: 'pending_verification',
        emailVerified: false,
      }).session(session);

      if (!user) {
        return;
      }

      const now = new Date();

      // Revoke previous unused verification tokens.
      await EmailVerificationToken.updateMany(
        {
          userId: user._id,
          usedAt: null,
          revokedAt: null,
        },
        {
          $set: {
            revokedAt: now,
          },
        },
        { session },
      );

      // Generate a new verification token.
      const verificationToken = generateEmailVerificationToken();
      const tokenHash = hashEmailVerificationToken(verificationToken);

      const expiresAt = new Date(now.getTime() + EMAIL_VERIFICATION_EXPIRY_HOURS * 60 * 60 * 1000);

      await EmailVerificationToken.create(
        [
          {
            userId: user._id,
            tokenHash,
            expiresAt,
          },
        ],
        { session },
      );

      verificationDetails = {
        userId: user._id.toString(),
        email: user.email,
        name: user.name,
      };

      // Keep the raw token only for email delivery.
      pendingVerificationToken = verificationToken;
      pendingVerificationTokenHash = tokenHash;
    });
  } finally {
    // Close the database session before sending the email.
    await session.endSession();
  }

  // Send email only after the transaction commits.
  if (!verificationDetails || !pendingVerificationToken) {
    return;
  }

  try {
    await sendVerificationEmail({
      email: verificationDetails.email,
      name: verificationDetails.name,
      verificationToken: pendingVerificationToken,
    });
  } catch (error) {
    logger.error(
      {
        err: error,
        userId: verificationDetails.userId,
      },
      'Failed to send email verification email.',
    );

    // Revoke the newly generated token if email delivery fails.
    if (pendingVerificationTokenHash) {
      try {
        await EmailVerificationToken.updateOne(
          {
            tokenHash: pendingVerificationTokenHash,
            usedAt: null,
            revokedAt: null,
          },
          {
            $set: {
              revokedAt: new Date(),
            },
          },
        );
      } catch (revokeError) {
        logger.error(
          {
            err: revokeError,
            userId: verificationDetails.userId,
          },
          'Failed to revoke verification token after email delivery failure.',
        );
      }
    }
  }
};
