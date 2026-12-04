import type { NextFunction, Request, Response } from 'express';
import {
  ForbiddenError,
  NotFoundError,
  TenantIsolationError,
  UnauthorizedError,
} from '@tenantos/shared-utils';
import { tenantConnectionManager } from '@/infrastructure/database/tenant-connection-manager.js';
import {
  getTenantDomainModel,
  getTenantModel,
  getTenantRegistryModel,
} from '@/models/platform/index.js';

/**
 * Resolves the active tenant strictly from server-verified domain/host or signed JWT tenantId.
 * Never trusts raw client-supplied tenant IDs in request bodies or query parameters.
 */
export async function resolveTenant(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const Tenant = getTenantModel();
    const TenantDomain = getTenantDomainModel();
    const TenantRegistry = getTenantRegistryModel();

    let tenantDoc = null;
    const hostHeader = req.hostname?.toLowerCase();

    if (hostHeader && hostHeader !== 'localhost' && hostHeader !== '127.0.0.1') {
      const domainRecord = await TenantDomain.findOne({ domain: hostHeader, verified: true });
      if (domainRecord) {
        tenantDoc = await Tenant.findById(domainRecord.tenantId);
      }
    }

    if (!tenantDoc && req.user?.tenantId) {
      tenantDoc = await Tenant.findById(req.user.tenantId);
    }

    if (!tenantDoc) {
      if (!req.user) {
        next(new UnauthorizedError('Authentication required to resolve tenant context'));
        return;
      }
      next(new NotFoundError('Tenant could not be resolved'));
      return;
    }

    if (req.user?.tenantId && String(tenantDoc._id) !== req.user.tenantId) {
      next(new TenantIsolationError('Token tenant scope does not match resolved tenant'));
      return;
    }

    if (tenantDoc.status !== 'active') {
      next(new ForbiddenError(`Tenant is currently ${tenantDoc.status}`));
      return;
    }

    const registry = await TenantRegistry.findOne({ tenantId: tenantDoc._id });
    if (!registry) {
      next(new NotFoundError('Tenant database registry entry missing'));
      return;
    }

    const connection = await tenantConnectionManager.getConnection(
      String(tenantDoc._id),
      registry.secretRef,
      registry.databaseName,
    );

    req.tenantContext = {
      tenantId: String(tenantDoc._id),
      slug: tenantDoc.slug,
      databaseName: registry.databaseName,
      status: tenantDoc.status,
      connection,
    };

    next();
  } catch (err) {
    next(err);
  }
}
