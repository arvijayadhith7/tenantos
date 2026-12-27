import bcrypt from 'bcrypt';

import { config } from '../../../config/config.js';

// Maximum password length supported by bcrypt is 72 UTF-8 bytes.
const BCRYPT_MAX_BYTES = 72;

// Validates password input before hashing or comparing.
const validatePassword = (password: string): void => {
  if (typeof password !== 'string' || password.length === 0) {
    throw new Error('Password must be a non-empty string.');
  }

  if (Buffer.byteLength(password, 'utf8') > BCRYPT_MAX_BYTES) {
    throw new Error('Password cannot exceed 72 UTF-8 bytes.');
  }
};

// Generates a secure password hash.
export const hashPassword = async (password: string): Promise<string> => {
  validatePassword(password);

  return bcrypt.hash(password, config.BCRYPT_SALT_ROUNDS);
};

// Compares a plain-text password with its stored hash.

export const comparePassword = async (password: string, passwordHash: string): Promise<boolean> => {
  validatePassword(password);

  if (typeof passwordHash !== 'string' || passwordHash.length === 0) {
    return false;
  }

  return bcrypt.compare(password, passwordHash);
};
