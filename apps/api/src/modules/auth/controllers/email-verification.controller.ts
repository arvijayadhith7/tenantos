import type { Request, Response, NextFunction } from 'express';

import { verifyEmail } from '../services/email-verification.service.js';
import { sendSuccess } from '../../../utils/api-response.js';
import type { EmailVerificationInput } from '../validators/email-verification.validator.js';

export const emailVerificationController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { token } = req.validatedData as EmailVerificationInput;

    const result = await verifyEmail(token);

    sendSuccess(res, {
      message: 'Email verified successfully. Your account is now active.',
      data: {
        userId: result.userId,
        email: result.email,
      },
    });
  } catch (error) {
    next(error);
  }
};
