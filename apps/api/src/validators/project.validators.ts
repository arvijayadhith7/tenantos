import { z } from 'zod';

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Project name must be at least 2 characters')
    .max(120, 'Project name cannot exceed 120 characters'),

  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(2, 'Project code must be at least 2 characters')
    .max(30, 'Project code cannot exceed 30 characters')
    .regex(
      /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/,
      'Please enter a valid project code',
    ),

  description: z
    .string()
    .trim()
    .max(2000, 'Description cannot exceed 2000 characters')
    .optional(),

  status: z
    .enum(['planning', 'active', 'on_hold', 'completed', 'cancelled'])
    .optional(),

  priority: z
    .enum(['low', 'medium', 'high', 'urgent'])
    .optional(),

  startDate: z.coerce.date().optional(),

  dueDate: z.coerce.date().optional(),
});

export const updateProjectSchema = createProjectSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required to update a project',
  });