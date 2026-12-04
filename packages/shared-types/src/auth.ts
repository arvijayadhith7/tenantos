export type MembershipStatus = 'active' | 'invited' | 'suspended';

export interface JwtPayload {
  sub: string;
  email: string;
  tenantId?: string;
  isPlatformAdmin?: boolean;
  tokenType: 'access' | 'refresh';
  iat?: number;
  exp?: number;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  isPlatformAdmin: boolean;
}
