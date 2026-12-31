import { z } from 'zod';

// Create Custom Role Validation
export const createRoleSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Role name must be at least 2 characters.')
      .max(100, 'Role name cannot exceed 100 characters.'),

    code: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, 'Role code must be at least 2 characters.')
      .max(50, 'Role code cannot exceed 50 characters.')
      .regex(
        /^[a-z0-9]+(?:_[a-z0-9]+)*$/,
        'Role code can contain lowercase letters, numbers and underscores.',
      ),

    description: z
      .string()
      .trim()
      .max(500, 'Description cannot exceed 500 characters.').optional(),
  })
  .strict();

// Update Custom Role Validation
export const updateRoleSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Role name must be at least 2 characters.')
      .max(100, 'Role name cannot exceed 100 characters.')
      .optional(),

    description: z
      .string()
      .trim()
      .max(500, 'Description cannot exceed 500 characters.').optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'At least one field is required.');

// Role ID Validation
export const roleParamsSchema = z
  .object({
    roleId: z
      .string()
      .regex(/^[a-f\d]{24}$/i, 'Invalid role ID.'),
  })
  .strict();

// Inferred Types
export type CreateRoleInput = z.infer<typeof createRoleSchema>;

export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;

export type RoleParamsInput = z.infer<typeof roleParamsSchema>;
