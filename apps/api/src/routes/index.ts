import { Router } from 'express';
import type { HealthCheckResponse } from '@tenantos/shared-types';
import { getPlatformConnection } from '@/infrastructure/database/platform-connection.js';
import { authRouter } from '@/modules/auth/auth.routes.js';
import { usersRouter } from '@/modules/users/users.routes.js';
import { tenantsRouter } from '@/modules/tenants/tenants.routes.js';
import { membershipsRouter } from '@/modules/memberships/memberships.routes.js';
import { invitationsRouter } from '@/modules/invitations/invitations.routes.js';
import { rbacRouter } from '@/modules/rbac/rbac.routes.js';
import { brandingRouter } from '@/modules/branding/branding.routes.js';
import { projectsRouter } from '@/modules/projects/projects.routes.js';
import { auditRouter } from '@/modules/audit/audit.routes.js';
import { platformRouter } from '@/modules/platform/platform.routes.js';

export const rootRouter = Router();

rootRouter.get('/health', (_req, res) => {
  const payload: HealthCheckResponse = {
    status: 'ok',
    service: 'tenantos-api',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  };
  res.status(200).json(payload);
});

rootRouter.get('/health/ready', (_req, res) => {
  const platformDbUp = getPlatformConnection().readyState === 1;
  const payload: HealthCheckResponse = {
    status: platformDbUp ? 'ok' : 'degraded',
    service: 'tenantos-api',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    checks: {
      platformDatabase: platformDbUp ? 'up' : 'down',
    },
  };
  res.status(platformDbUp ? 200 : 503).json(payload);
});

const apiV1 = Router();
apiV1.use('/auth', authRouter);
apiV1.use('/users', usersRouter);
apiV1.use('/tenants', tenantsRouter);
apiV1.use('/memberships', membershipsRouter);
apiV1.use('/invitations', invitationsRouter);
apiV1.use('/rbac', rbacRouter);
apiV1.use('/branding', brandingRouter);
apiV1.use('/projects', projectsRouter);
apiV1.use('/audit', auditRouter);
apiV1.use('/platform', platformRouter);

rootRouter.use('/api/v1', apiV1);
