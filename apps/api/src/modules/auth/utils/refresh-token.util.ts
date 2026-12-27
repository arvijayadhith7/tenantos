import { createHash } from 'node:crypto';

// Generate SHA-256 hash of refresh token
export const hashRefreshToken = (token: string): string => {
  return createHash('sha256').update(token).digest('hex');
};
