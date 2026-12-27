// Represents the authenticated user attached to Express Request.

export interface AuthenticatedUser {
  userId: string;
  email: string;
  tenantId?: string;
}

// Represents access and refresh tokens returned by authentication services.
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

// Supported JWT token types.
export type TokenType = 'access' | 'refresh';

// Represents the validated payload of an access or refresh JWT.
export interface AuthTokenPayload {
  sub: string;
  email: string;
  type: TokenType;
}
