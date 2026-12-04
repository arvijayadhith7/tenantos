import type {
  AuthenticatedRequestUser,
  MembershipContext,
  ResolvedTenantContext,
} from './context.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      requestId?: string;
      user?: AuthenticatedRequestUser;
      tenantContext?: ResolvedTenantContext;
      membership?: MembershipContext;
    }
  }
}

export {};
