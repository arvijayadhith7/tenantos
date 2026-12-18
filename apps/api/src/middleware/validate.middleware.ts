import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

import { AppError } from '../utils/errors/app-error.js';

type RequestSource = 'body' | 'params' | 'query';

export const validate = <T>(schema: ZodType<T>, source: RequestSource = 'body'): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const message = result.error.issues
        .map((issue) => {
          const path = issue.path.join('.');
          return path ? `${path}: ${issue.message}` : issue.message;
        })
        .join(', ');

      return next(new AppError(message, 400));
    }

    req.validatedData = result.data;

    next();
  };
};
