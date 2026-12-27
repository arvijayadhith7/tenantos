import { AppError } from '../../../utils/errors/app-error.js';
import { logger } from '../../../infrastructure/logging/logger.js';

import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';
import { getUserModel } from '../../../models/platform/user.model.js';
import { comparePassword } from '../utils/password.util.js';
import { generateAccessToken } from '../utils/jwt.util.js';
import { createRefreshTokenSession, revokeRefreshToken } from './refresh-token.service.js';
import type { LoginInput } from '../validators/login.validator.js';

export interface LoginServiceResult {
  userId: string;
  name: string;
  email: string;
  accessToken: string;
  refreshToken: string;
}

export const loginUser = async (input: LoginInput): Promise<LoginServiceResult> => {
  const connection = getPlatformConnection();
  const User = getUserModel(connection);

  // Find user and explicitly include passwordHash.
  const user = await User.findOne({
    email: input.email,
  }).select('+passwordHash');

  // Reject invalid credentials with a generic response.
  if (!user || !user.passwordHash) {
    throw new AppError('Invalid email or password.', 401);
  }

  // Verify password before checking account status.
  const isPasswordValid = await comparePassword(input.password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  // Check account status and email verification.
  if (user.status === 'pending_verification' || !user.emailVerified) {
    throw new AppError('Please verify your email address before logging in.', 403);
  }

  if (user.status !== 'active') {
    throw new AppError('Your account is currently unavailable. Please contact support.', 403);
  }

  // Generate access token.
  const accessToken = await generateAccessToken(user._id.toString(), user.email);

  // Create and store refresh-token session.
  const refreshToken = await createRefreshTokenSession({
    userId: user._id.toString(),
    email: user.email,
  });

  // Update last login only after refresh-token creation succeeds.
  try {
    user.lastLoginAt = new Date();
    await user.save();
  } catch (error) {
    // Revoke the newly created session if updating the user fails.
    try {
      await revokeRefreshToken({ refreshToken });
    } catch (cleanupError) {
      logger.error(
        { error: cleanupError, userId: user._id.toString() },
        'Failed to revoke refresh token after login update failure.',
      );
    }

    throw error;
  }

  return {
    userId: user._id.toString(),
    name: user.name,
    email: user.email,
    accessToken,
    refreshToken,
  };
};
