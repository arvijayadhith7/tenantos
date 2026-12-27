import type { NextFunction, Request, Response } from 'express';

import { config } from '../config/config.js';
import { AppError } from '../utils/errors/app-error.js';
import { logger } from '../infrastructure/logging/logger.js';

export const errorMiddleware = (
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  let statusCode = 500;
  let message = 'Internal server error';

  if (error instanceof AppError) {
    const isValidStatusCode =
      Number.isInteger(error.statusCode) && error.statusCode >= 400 && error.statusCode <= 599;

    if (isValidStatusCode) {
      statusCode = error.statusCode;
      message = error.message;
    }
  }

  if (statusCode >= 500) {
    logger.error({
      err: error,
      statusCode
    },
      'Application error'
    );
  } else {
    logger.warn({
      err: error,
      statusCode
    },
      'Client request error'
    );
  }


  res.status(statusCode).json({
    success: false,
    message,
    timestamp: new Date().toISOString(),
    ...(config.NODE_ENV !== 'production' &&
      error instanceof Error && {
        stack: error.stack,
      }),
  });
};
