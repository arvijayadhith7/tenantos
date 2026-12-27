import type { Response } from 'express';

import type { ApiSuccessResponse, SuccessResponseOptions } from '../types/api-response.types.js';

export const sendSuccess = <T = unknown>(
  res: Response,
  options: SuccessResponseOptions<T>,
): Response<ApiSuccessResponse<T>> => {
  const { message, data, statusCode = 200 } = options;

  const response: ApiSuccessResponse<T> = {
    success: true,
    message,
    ...(data !== undefined && { data }),
    timestamp: new Date().toISOString(),
  };

  return res.status(statusCode).json(response);
};
