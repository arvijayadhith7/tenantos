import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';
import { logger } from '../../../infrastructure/logging/logger.js';
import { getEmailVerificationTokenModel } from '../../../models/platform/email-verification-token.model.js';
import { getUserModel } from '../../../models/platform/user.model.js';
import { AppError } from '../../../utils/errors/app-error.js';

import {
  generateEmailVerificationToken,
  hashEmailVerificationToken,
} from '../utils/email-verification.util.js';

import { hashPassword } from '../utils/password.util.js';
import type { RegisterInput } from '../validators/register.validator.js';
import { sendVerificationEmail } from './email.service.js';

const EMAIL_VERIFICATION_EXPIRY_HOURS = 24;

export interface RegisterServiceResult {
  userId: string;
  email: string;
}

export const registerUser = async (input: RegisterInput): Promise<RegisterServiceResult> => {
  const connection = getPlatformConnection();

  const User = getUserModel(connection);
  const EmailVerificationToken = getEmailVerificationTokenModel(connection);

  const existingUser = await User.findOne({
    email: input.email,
  }).lean();

  if (existingUser) {
    throw new AppError('Unable to register with this email address.', 409);
  }

  const passwordHash = await hashPassword(input.password);

  const verificationToken = generateEmailVerificationToken();
  const tokenHash = hashEmailVerificationToken(verificationToken);

  const expiresAt = new Date(Date.now() + EMAIL_VERIFICATION_EXPIRY_HOURS * 60 * 60 * 1000);

  const session = await connection.startSession();

  let result: RegisterServiceResult | undefined;

  try {
    await session.withTransaction(async () => {
      const [user] = await User.create(
        [
          {
            name: input.name,
            email: input.email,
            passwordHash,
            authProviders: [
              {
                provider: 'password',
                linkedAt: new Date(),
              },
            ],
            status: 'pending_verification',
            emailVerified: false,
          },
        ],
        { session },
      );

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

      result = {
        userId: user._id.toString(),
        email: user.email,
      };
    });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
      throw new AppError('Unable to register with this email address.', 409);
    }

    throw error;
  } finally {
    await session.endSession();
  }

  if (!result) {
    throw new AppError('Registration could not be completed.', 500);
  }

  // Send the verification email only after the transaction commits.
  try {
    await sendVerificationEmail({
      email: result.email,
      name: input.name,
      verificationToken,
    });
  } catch (error) {
    logger.error(
      { error: error, userId: result.userId, email: result.email },
      'Registration verification email delivery failed.',
    );

    // Revoke the token because the user did not receive the email.
    try {
      await EmailVerificationToken.updateOne(
        {
          tokenHash,
          usedAt: null,
          revokedAt: null,
        },
        {
          $set: {
            revokedAt: new Date(),
          },
        },
      );
    } catch (cleanupError) {
      logger.error(
        { error: cleanupError, userId: result.userId },
        'Failed to revoke verification token after email delivery failure.',
      );
    }

    throw new AppError(
      'Registration was created, but the verification email could not be sent. Please request a new verification email.',
      503,
    );
  }

  return result;
};
