import { Request, Response, NextFunction } from 'express';

import {
  getTenantUsers,
  getTenantUserById,
  updateTenantUserProfile,
} from '../services/user.service.js';
import { AppError } from '../../../utils/errors/app-error.js';

interface ValidatedUserQuery {
  page?: number;
  limit?: number;
  search?: string;
}

interface ValidatedUserProfile {
  name?: string;
  avatarUrl?: string | null;
}

export const getTenantUsersController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.tenantContext || !req.user) {
      throw new AppError('Tenant context or user authentication missing.', 401);
    }

    const query = req.validatedData as ValidatedUserQuery;

    const page = Number(query?.page ?? 1);
    const limit = Number(query?.limit ?? 10);
    const search = query?.search;

    const result = await getTenantUsers({
      tenantId: req.tenantContext.tenantId,
      page,
      limit,
      search,
      tenantConnection: req.tenantContext.connection,
    });

    return res.status(200).json({
      success: true,
      message: 'Tenant users fetched successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getTenantUserByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.tenantContext || !req.user) {
      throw new AppError('Tenant context or user authentication missing.', 401);
    }

    const result = await getTenantUserById({
      tenantId: req.tenantContext.tenantId,
      userId: String(req.params.userId),
      tenantConnection: req.tenantContext.connection,
    });

    return res.status(200).json({
      success: true,
      message: 'Tenant user fetched successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTenantUserProfileController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.tenantContext || !req.user) {
      throw new AppError('Tenant context or user authentication missing.', 401);
    }

    const result = await updateTenantUserProfile({
      tenantId: req.tenantContext.tenantId,
      userId: String(req.params.userId),
      name: (req.validatedData as ValidatedUserProfile)?.name,
      avatarUrl: (req.validatedData as ValidatedUserProfile)?.avatarUrl,
      tenantConnection: req.tenantContext.connection,
    });

    return res.status(200).json({
      success: true,
      message: 'Tenant user profile updated successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
