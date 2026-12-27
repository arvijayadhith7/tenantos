import { afterEach, describe, expect, it, vi } from 'vitest';
import type { NextFunction, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError, z } from 'zod';

import { errorMiddleware } from '../src/middleware/error.middleware.js';
import { AppError } from '../src/utils/errors/app-error.js';

const mocks = vi.hoisted(() => ({
  config: {
    NODE_ENV: 'development',
  },
  logger: {
    error: vi.fn(),
    warn: vi.fn(),
  },
}));

vi.mock('../src/config/config.js', () => ({
  config: mocks.config,
}));

vi.mock('../src/infrastructure/logging/logger.js', () => ({
  logger: mocks.logger,
}));

const createMockResponse = () => {
  const res = {
    headersSent: false,
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };

  return res as unknown as Response;
};

describe('Error Middleware Security Tests', () => {
  afterEach(() => {
    mocks.config.NODE_ENV = 'development';
    vi.clearAllMocks();
  });

  it('should include stack trace in development', () => {
    const error = new AppError('Authentication required.', 401);
    const res = createMockResponse();
    const next = vi.fn() as unknown as NextFunction;

    errorMiddleware(error, {} as never, res, next);

    expect(res.status).toHaveBeenCalledWith(401);

    const responseBody = vi.mocked(res.json).mock.calls[0][0];

    expect(responseBody).toMatchObject({
      success: false,
      message: 'Authentication required.',
    });

    expect(responseBody).toHaveProperty('stack');
  });

  it('should hide stack trace in production', () => {
    mocks.config.NODE_ENV = 'production';

    const error = new AppError('Authentication required.', 401);
    const res = createMockResponse();
    const next = vi.fn() as unknown as NextFunction;

    errorMiddleware(error, {} as never, res, next);

    expect(res.status).toHaveBeenCalledWith(401);

    const responseBody = vi.mocked(res.json).mock.calls[0][0];

    expect(responseBody).toMatchObject({
      success: false,
      message: 'Authentication required.',
    });

    expect(responseBody).not.toHaveProperty('stack');
  });

  it('should hide internal error details in production', () => {
    mocks.config.NODE_ENV = 'production';

    const error = new Error('Database connection failed');
    const res = createMockResponse();
    const next = vi.fn() as unknown as NextFunction;

    errorMiddleware(error, {} as never, res, next);

    expect(res.status).toHaveBeenCalledWith(500);

    const responseBody = vi.mocked(res.json).mock.calls[0][0];

    expect(responseBody).toMatchObject({
      success: false,
      message: 'Internal server error',
    });

    expect(responseBody).not.toHaveProperty('stack');
    expect(responseBody).not.toHaveProperty('message', error.message);
  });

  it('should handle Zod validation errors with 400', () => {
    const schema = z.object({ email: z.string().email() });

    let error: ZodError | undefined;

    try {
      schema.parse({ email: 'invalid-email' });
    } catch (caught) {
      error = caught as ZodError;
    }

    const res = createMockResponse();

    errorMiddleware(error, {} as never, res, vi.fn() as unknown as NextFunction);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(vi.mocked(res.json).mock.calls[0][0]).toMatchObject({
      success: false,
      message: 'Validation failed.',
    });
  });

  it('should handle Mongoose validation errors with 400', () => {
    const error = new mongoose.Error.ValidationError();

    const res = createMockResponse();

    errorMiddleware(error, {} as never, res, vi.fn() as unknown as NextFunction);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(vi.mocked(res.json).mock.calls[0][0]).toMatchObject({
      success: false,
      message: 'Validation failed.',
    });
  });

  it('should handle Mongoose cast errors with 400', () => {
    const error = new mongoose.Error.CastError('ObjectId', 'invalid-id', '_id');

    const res = createMockResponse();

    errorMiddleware(error, {} as never, res, vi.fn() as unknown as NextFunction);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(vi.mocked(res.json).mock.calls[0][0]).toMatchObject({
      success: false,
      message: 'Invalid resource identifier.',
    });
  });

  it('should handle MongoDB duplicate key errors with 409', () => {
    const error = { code: 11000 };

    const res = createMockResponse();

    errorMiddleware(error, {} as never, res, vi.fn() as unknown as NextFunction);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(vi.mocked(res.json).mock.calls[0][0]).toMatchObject({
      success: false,
      message: 'Resource already exists.',
    });
  });

  it('should forward error when response headers are already sent', () => {
    const error = new Error('Response already started');
    const res = createMockResponse();
    const next = vi.fn();

    Object.defineProperty(res, 'headersSent', {
      value: true,
    });

    errorMiddleware(error, {} as never, res, next as unknown as NextFunction);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it('should use 500 for an AppError with an invalid status code', () => {
    const error = new AppError('Invalid status', 200);
    const res = createMockResponse();

    errorMiddleware(error, {} as never, res, vi.fn() as unknown as NextFunction);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(vi.mocked(res.json).mock.calls[0][0]).toMatchObject({
      success: false,
      message: 'Internal server error',
    });
  });
});
