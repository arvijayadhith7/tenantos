import { Types } from 'mongoose';

import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';
import { getUserModel } from '../../../models/platform/user.model.js';
import { AppError } from '../../../utils/errors/app-error.js';

interface GetCurrentUserInput {
  userId: string;
}

export const getCurrentUser = async ({ userId }: GetCurrentUserInput) => {
  // Validate user identity before querying the database.
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user identity.', 401);
  }

  const connection = getPlatformConnection();
  const User = getUserModel(connection);

  // Fetch only active and email-verified user accounts.
  const user = await User.findOne({
    _id: userId,
    status: 'active',
    emailVerified: true,
  }).select(
    'name email status emailVerified emailVerifiedAt avatarUrl lastLoginAt createdAt updatedAt',
  );

  if (!user) {
    throw new AppError('User account not found or is not active.', 404);
  }

  // Return an explicit safe response object.
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    status: user.status,
    emailVerified: user.emailVerified,
    emailVerifiedAt: user.emailVerifiedAt,
    avatarUrl: user.avatarUrl,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};
