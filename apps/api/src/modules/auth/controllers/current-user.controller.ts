import type { Request, Response, NextFunction } from 'express';

import { getCurrentUser } from '../services/current-user.service.js';
import { AppError } from '../../../utils/errors/app-error.js';

export const currentUserController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required.', 401);
    }

    const user = await getCurrentUser({
      userId: req.user.userId,
    });

    res.status(200).json({
      success: true,
      message: 'User profile fetched successfully.',
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};
