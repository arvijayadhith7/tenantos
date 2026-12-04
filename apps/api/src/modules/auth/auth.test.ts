import { describe, expect, it } from 'vitest';
import { authService } from './auth.service.js';

describe('AuthService', () => {
  it('hashes and verifies passwords with timing-safe scrypt', () => {
    const hash = authService.hashPassword('SuperSecretPass123!');
    expect(hash).toContain(':');
    expect(authService.verifyPassword('SuperSecretPass123!', hash)).toBe(true);
    expect(authService.verifyPassword('WrongPassword', hash)).toBe(false);
  });

  it('issues and verifies access & refresh tokens', () => {
    const tokens = authService.issueTokens({
      sub: 'user-123',
      email: 'nitin@tenantos.io',
      tenantId: 'tenant-1',
    });

    expect(tokens.accessToken).toBeTruthy();
    expect(tokens.refreshToken).toBeTruthy();

    const decodedRefresh = authService.verifyRefreshToken(tokens.refreshToken);
    expect(decodedRefresh.sub).toBe('user-123');
    expect(decodedRefresh.tenantId).toBe('tenant-1');
    expect(() => authService.verifyRefreshToken(tokens.accessToken)).toThrow();
  });
});
