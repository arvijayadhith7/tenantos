import { z } from 'zod';

export const updateTenantSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Tenant name must be at least 2 characters.')
      .max(150, 'Tenant name cannot exceed 150 characters.')
      .optional(),

    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, 'Tenant slug must be at least 3 characters.')
      .max(63, 'Tenant slug cannot exceed 63 characters.')
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Tenant slug can contain lowercase letters, numbers, and hyphens only.',
      )
      .optional(),
  })
  .strict()
  .refine((data) => data.name !== undefined || data.slug !== undefined, {
    message: 'At least one field (name or slug) is required.',
  });

export type UpdateTenantInput = z.infer<typeof updateTenantSchema>;
