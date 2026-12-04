import type { NextFunction, Request, Response } from 'express';
import { AppError } from '@tenantos/shared-utils';

interface RateBucket {
  count: number;
  resetAt: number;
}

const memoryBuckets = new Map<string, RateBucket>();

export function rateLimit(maxRequests = 100, windowMs = 60_000) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = `${req.ip ?? 'unknown'}:${req.baseUrl}`;
    const now = Date.now();
    const bucket = memoryBuckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(maxRequests - 1));
      next();
      return;
    }

    if (bucket.count >= maxRequests) {
      next(new AppError('Too many requests, please try again later', 429, 'RATE_LIMIT_EXCEEDED'));
      return;
    }

    bucket.count += 1;
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - bucket.count)));
    next();
  };
}
