import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters.')
      .max(100, 'Name cannot exceed 100 characters.'),

    email: z
      .string()
      .trim()
      .email('Please provide a valid email address.')
      .toLowerCase(),

    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long.')
      .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password cannot exceed 72 bytes.')
      .refine((value) => value.trim().length > 0, 'Password cannot contain only whitespace.'),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
