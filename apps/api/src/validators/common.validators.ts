import { z } from 'zod';

export const emailSchema = z.string().trim().email('Please provide a valid email address');

export const passwordSchema = z.string().min(8, 'Password must be at least 8 characters');

export const nameSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(100, 'Name cannot exceed 100 characters');
