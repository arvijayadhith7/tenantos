import type { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';

import { verifyAccessToken } from '../modules/auth/utils/jwt.util.js';
import { getPlatformConnection } from '../infrastructure/database/connection/platform-connection.js';
import { getUserModel } from '../models/platform/user.model.js';
import { AppError } from '../utils/errors/app-error.js';

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    // 1. Extract and validate Authorization header.
    const authorization = req.headers.authorization;

    const [scheme, ...tokenParts] = authorization?.trim().split(/\s+/) ?? [];

    if (scheme?.toLowerCase() !== 'bearer' || tokenParts.length !== 1 || !tokenParts[0]) {
      throw new AppError('Authentication required.', 401);
    }

    const token = tokenParts[0];

    // 2. Verify access token.
    let payload;

    try {
      payload = await verifyAccessToken(token);
    } catch {
      throw new AppError('Invalid or expired access token.', 401);
    }

    // 3. Validate MongoDB ObjectId before database query.
    if (!Types.ObjectId.isValid(payload.sub)) {
      throw new AppError('Invalid or expired access token.', 401);
    }

    // 4. Get user from the Platform Database.
    const connection = getPlatformConnection();
    const User = getUserModel(connection);

    const user = await User.findById(payload.sub);

    // 5. Ensure the user still exists.
    if (!user) {
      throw new AppError('Invalid or expired access token.', 401);
    }

    // 6. Check current account status.
    if (user.status !== 'active' || !user.emailVerified) {
      throw new AppError('Account is not active.', 403);
    }

    // 7. Ensure token email matches the current database email.
    if (user.email !== payload.email) {
      throw new AppError('Invalid or expired access token.', 401);
    }

    // 8. Attach authenticated user to the request.
    req.user = {
      userId: user._id.toString(),
      email: user.email,
    };

    next();
  } catch (error) {
    next(error);
  }
};
