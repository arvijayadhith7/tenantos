import { z } from 'zod';

// Create Invitation Validation
export const createInvitationSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email('Please enter a valid email address.')
      .max(254, 'Email cannot exceed 254 characters.')
      .toLowerCase(),
  })
  .strict();

// Accept Invitation Validation
export const acceptInvitationSchema = z
  .object({
    token: z
      .string()
      .trim()
      .min(64, 'Invalid invitation token.')
      .max(64, 'Invalid invitation token.')
      .regex(/^[a-f0-9]{64}$/i, 'Invalid invitation token.'),
  })
  .strict();

// Invitation ID Validation
export const invitationParamsSchema = z
  .object({
    invitationId: z
      .string()
      .regex(/^[a-f\d]{24}$/i, 'Invalid invitation ID.'),
  })
  .strict();

// Invitation List Query Validation
export const invitationListQuerySchema = z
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

    status: z.enum(['pending', 'accepted', 'expired', 'revoked']).optional(),
  })
  .strict();

// Inferred Types
export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;

export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>;

export type InvitationParamsInput = z.infer<typeof invitationParamsSchema>;

export type InvitationListQueryInput = z.infer<typeof invitationListQuerySchema>;
