import { describe, expect, it } from 'vitest';
import { rbacService } from './rbac.service.js';

describe('RbacService', () => {
  it('evaluates exact, resource-wildcard, and global-wildcard permissions', () => {
    expect(rbacService.hasPermission(['projects:read'], 'projects:read')).toBe(true);
    expect(rbacService.hasPermission(['projects:*'], 'projects:write')).toBe(true);
    expect(rbacService.hasPermission(['*:*'], 'audit:delete')).toBe(true);
    expect(rbacService.hasPermission(['projects:read'], 'projects:write')).toBe(false);
  });
});
