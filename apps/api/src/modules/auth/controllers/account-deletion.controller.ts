import type { Request, Response, NextFunction } from 'express';

import { deleteAccount } from '../services/account-deletion.service.js';
import { sendSuccess } from '../../../utils/api-response.js';
import { AppError } from '../../../utils/errors/app-error.js';

import type { AccountDeletionInput } from '../validators/account-deletion.validator.js';

export const accountDeletionController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { password } = req.validatedData as AccountDeletionInput;

    const userId = req.user?.userId;

    if (!userId) {
      throw new AppError('Authentication required.', 401);
    }

    await deleteAccount(userId, password);

    sendSuccess(res, {
      message: 'Your account has been deactivated successfully.',
    });
  } catch (error) {
    next(error);
  }
};
