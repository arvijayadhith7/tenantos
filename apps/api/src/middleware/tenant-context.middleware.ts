import type { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';

import { getPlatformConnection } from '../infrastructure/database/connection/platform-connection.js';
import { getTenantDatabaseConnection } from '../infrastructure/database/connection/tenant-connection.js';

import { getMembershipModel } from '../models/platform/membership.model.js';
import { getTenantModel } from '../models/platform/tenant.model.js';
import { getTenantRegistryModel } from '../models/platform/tenant-registry.model.js';

import { AppError } from '../utils/errors/app-error.js';

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export const resolveTenantContext = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    // Authentication must run before tenant resolution.
    if (!req.user) {
      throw new AppError('Authentication required.', 401);
    }

    // Validate the authenticated user's ID.
    if (!OBJECT_ID_REGEX.test(req.user.userId)) {
      throw new AppError('Invalid authenticated user.', 401);
    }

    // Client may provide a tenant ID, never a database name.
    const tenantId = req.get('X-Tenant-Id')?.trim();

    if (!tenantId || !OBJECT_ID_REGEX.test(tenantId)) {
      throw new AppError('A valid tenant ID is required.', 400);
    }

    const platformConnection = getPlatformConnection();

    const Membership = getMembershipModel(platformConnection);
    const Tenant = getTenantModel(platformConnection);
    const TenantRegistry = getTenantRegistryModel(platformConnection);

    const userObjectId = new Types.ObjectId(req.user.userId);
    const tenantObjectId = new Types.ObjectId(tenantId);

    // 1. Verify active membership.
    const membership = await Membership.findOne({
      userId: userObjectId,
      tenantId: tenantObjectId,
      status: 'active',
    }).lean();

    if (!membership) {
      throw new AppError('You do not have access to this tenant.', 403);
    }

    // 2. Verify active tenant.
    const tenant = await Tenant.findOne({
      _id: tenantObjectId,
      status: 'active',
    }).lean();

    if (!tenant) {
      throw new AppError('Tenant is not active or does not exist.', 403);
    }

    // 3. Resolve the active tenant registry.
    const registry = await TenantRegistry.findOne({
      tenantId: tenantObjectId,
      status: 'active',
    }).lean();

    if (!registry) {
      throw new AppError('Tenant database is not available.', 503);
    }

    // 4. Validate the trusted database name.
    if (!/^tenantos_t_[a-f0-9]+$/.test(registry.databaseName)) {
      throw new AppError('Tenant database configuration is invalid.', 503);
    }

    // 5. Resolve connection from the backend registry only.
    let connection;

    try {
      connection = getTenantDatabaseConnection(registry.databaseName);
    } catch {
      throw new AppError('Tenant database is not available.', 503);
    }

    // 6. Attach verified tenant context to the request.
    req.tenantContext = {
      tenantId: tenant._id.toString(),
      databaseName: registry.databaseName,
      connection,
    };

    return next();
  } catch (error) {
    return next(error);
  }
};
