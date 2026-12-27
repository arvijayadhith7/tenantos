import { z } from 'zod';

export const createTenantSchema =
  z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Tenant name must be at least 2 characters.')
      .max(150, 'Tenant name cannot exceed 150 characters.'),

    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, 'Tenant slug must be at least 3 characters.')
      .max(63, 'Tenant slug cannot exceed 63 characters.')
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Tenant slug can contain lowercase letters, numbers, and hyphens only.',
      ),
  })
  .strict();

export type CreateTenantInput = z.infer<typeof createTenantSchema>;
