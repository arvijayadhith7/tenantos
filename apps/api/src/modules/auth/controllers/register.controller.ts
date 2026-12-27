import type { NextFunction, Request, Response } from 'express';

import { registerUser } from '../services/register.service.js';
import type { RegisterInput } from '../validators/register.validator.js';

import { sendSuccess } from '../../../utils/api-response.js';

export const registerController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const input = req.validatedData as RegisterInput;

    const result = await registerUser(input);

    sendSuccess(res, {
      message: 'Registration successful. Please verify your email.',
      data: {
        userId: result.userId,
        email: result.email,
      },
      statusCode: 201,
    });
  } catch (error) {
    next(error);
  }
};
