import type { Request, Response, NextFunction } from 'express';

import { provisionTenant } from '../service/tenant-provisioning.service.js';
import {
  getMyTenants,
  getTenantById,
  updateTenant,
  deleteTenant,
} from '../service/tenant-query.service.js';
import type { CreateTenantInput } from '../validators/create-tenant.validator.js';
import type { UpdateTenantInput } from '../validators/update-tenant.validator.js';
import { AppError } from '../../../utils/errors/app-error.js';

export const createTenantController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required.', 401);
    }

    const input = req.validatedData as CreateTenantInput;

    const tenant = await provisionTenant({
      name: input.name,
      slug: input.slug,
      userId: req.user.userId,
    });

    res.status(201).json({
      success: true,
      message: 'Tenant created successfully.',
      data: {
        tenantId: tenant.tenantId,
        name: tenant.name,
        slug: tenant.slug,
        status: tenant.status,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getMyTenantsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required.', 401);
    }

    const tenants = await getMyTenants(req.user.userId);

    res.status(200).json({
      success: true,
      message: 'Tenants fetched successfully.',
      data: tenants,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getTenantByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required.', 401);
    }

    const tenantId = req.params.tenantId;

    if (typeof tenantId !== 'string') {
      throw new AppError('Invalid tenant ID.', 400);
    }

    const tenant = await getTenantById(req.user.userId, tenantId);

    res.status(200).json({
      success: true,
      message: 'Tenant fetched successfully.',
      data: tenant,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateTenantController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required.', 401);
    }

    const tenantId = req.params.tenantId;

    if (typeof tenantId !== 'string') {
      throw new AppError('Invalid tenant ID.', 400);
    }

    const input = req.validatedData as UpdateTenantInput;

    const tenant = await updateTenant(req.user.userId, tenantId, input);

    res.status(200).json({
      success: true,
      message: 'Tenant updated successfully.',
      data: tenant,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};


export const deleteTenantController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required.', 401);
    }

    const tenantId = req.params.tenantId;

    if (typeof tenantId !== 'string') {
      throw new AppError('Invalid tenant ID.', 400);
    }

    const tenant = await deleteTenant(req.user.userId, tenantId);

    res.status(200).json({
      success: true,
      message: 'Tenant deactivated successfully.',
      data: tenant,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

