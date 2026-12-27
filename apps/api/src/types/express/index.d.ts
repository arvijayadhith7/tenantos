import type { AuthenticatedUser } from '../../modules/auth/types/auth.types.js';
import type { TenantContext } from '../tenant.types.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      tenantContext?: TenantContext;
    }
  }
}

export {};
