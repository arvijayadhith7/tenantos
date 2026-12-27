import { createHash, randomBytes } from 'node:crypto';

export const generateEmailVerificationToken = (): string => {
  return randomBytes(32).toString('hex');
};

export const hashEmailVerificationToken = (token: string): string => {
  return createHash('sha256').update(token).digest('hex');
};
