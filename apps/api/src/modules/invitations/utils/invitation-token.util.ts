import { createHash, randomBytes } from 'node:crypto';

const INVITATION_TOKEN_BYTES = 32;

// Generate a cryptographically secure invitation token.
export const generateInvitationToken = (): string => {
  return randomBytes(INVITATION_TOKEN_BYTES).toString('hex');
};

// Hash the invitation token before storing it in the database.
export const hashInvitationToken = (token: string): string => {
  return createHash('sha256').update(token).digest('hex');
};
