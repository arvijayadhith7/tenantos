import { z } from 'zod';

export const membershipParamsSchema = z
  .object({
    membershipId: z
      .string()
      .regex(/^[a-f\d]{24}$/i, 'Invalid membership ID.'),
  })
  .strict();

export const membershipListQuerySchema = z
  .object({
    page: z.coerce
      .number()
      .int('Page must be an integer.')
      .min(1, 'Page must be at least 1.')
      .default(1),

    limit: z.coerce
      .number()
      .int('Limit must be an integer.')
      .min(1, 'Limit must be at least 1.')
      .max(100, 'Limit cannot exceed 100.')
      .default(10),
  })
  .strict();

export type MembershipParamsInput = z.infer<typeof membershipParamsSchema>;

export type MembershipListQueryInput = z.infer<typeof membershipListQuerySchema>;
