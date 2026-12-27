import { Types } from 'mongoose';

import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';
import { getMembershipModel } from '../../../models/platform/membership.model.js';
import { getTenantModel } from '../../../models/platform/tenant.model.js';
import { AppError } from '../../../utils/errors/app-error.js';
import type { UpdateTenantInput } from '../validators/update-tenant.validator.js';

interface TenantListItem {
  tenantId: string;
  name: string;
  slug: string;
  status: string;
}

// Get all active tenants belonging to the authenticated user.
export const getMyTenants = async (userId: string): Promise<TenantListItem[]> => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  const platformConnection = getPlatformConnection();

  const Membership = getMembershipModel(platformConnection);
  const Tenant = getTenantModel(platformConnection);

  const tenantIds = await Membership.distinct('tenantId', {
    userId: new Types.ObjectId(userId),
    status: 'active',
  });

  if (tenantIds.length === 0) {
    return [];
  }

  const tenants = await Tenant.find({
    _id: { $in: tenantIds },
    status: 'active',
  })
    .select('_id name slug status')
    .sort({ createdAt: -1 })
    .lean();

  return tenants.map((tenant) => ({
    tenantId: tenant._id.toString(),
    name: tenant.name,
    slug: tenant.slug,
    status: tenant.status,
  }));
};

// Get one tenant by ID after verifying active membership.
export const getTenantById = async (userId: string, tenantId: string): Promise<TenantListItem> => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  if (!Types.ObjectId.isValid(tenantId)) {
    throw new AppError('Invalid tenant ID.', 400);
  }

  const platformConnection = getPlatformConnection();

  const Membership = getMembershipModel(platformConnection);
  const Tenant = getTenantModel(platformConnection);

  const userObjectId = new Types.ObjectId(userId);
  const tenantObjectId = new Types.ObjectId(tenantId);

  const membership = await Membership.exists({
    userId: userObjectId,
    tenantId: tenantObjectId,
    status: 'active',
  });

  if (!membership) {
    throw new AppError('You do not have access to this tenant.', 403);
  }

  const tenant = await Tenant.findOne({
    _id: tenantObjectId,
    status: 'active',
  })
    .select('_id name slug status')
    .lean();

  if (!tenant) {
    throw new AppError('Tenant is not active or does not exist.', 404);
  }

  return {
    tenantId: tenant._id.toString(),
    name: tenant.name,
    slug: tenant.slug,
    status: tenant.status,
  };
};

// Update tenant name or slug after verifying active membership.
export const updateTenant = async (
  userId: string,
  tenantId: string,
  updateData: UpdateTenantInput,
): Promise<TenantListItem> => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  if (!Types.ObjectId.isValid(tenantId)) {
    throw new AppError('Invalid tenant ID.', 400);
  }

  const platformConnection = getPlatformConnection();

  const Membership = getMembershipModel(platformConnection);
  const Tenant = getTenantModel(platformConnection);

  const userObjectId = new Types.ObjectId(userId);
  const tenantObjectId = new Types.ObjectId(tenantId);

  const membership = await Membership.exists({
    userId: userObjectId,
    tenantId: tenantObjectId,
    status: 'active',
  });

  if (!membership) {
    throw new AppError('You do not have access to this tenant.', 403);
  }

  try {
    const tenant = await Tenant.findOneAndUpdate(
      {
        _id: tenantObjectId,
        status: 'active',
      },
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      },
    )
      .select('_id name slug status')
      .lean();

    if (!tenant) {
      throw new AppError('Tenant is not active or does not exist.', 404);
    }

    return {
      tenantId: tenant._id.toString(),
      name: tenant.name,
      slug: tenant.slug,
      status: tenant.status,
    };
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
      throw new AppError('This tenant slug is already in use.', 409);
    }

    throw error;
  }
};


export const deleteTenant = async (userId: string, tenantId: string): Promise<TenantListItem> => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  if (!Types.ObjectId.isValid(tenantId)) {
    throw new AppError('Invalid tenant ID.', 400);
  }

  const platformConnection = getPlatformConnection();

  const Membership = getMembershipModel(platformConnection);
  const Tenant = getTenantModel(platformConnection);

  const userObjectId = new Types.ObjectId(userId);
  const tenantObjectId = new Types.ObjectId(tenantId);

  const session = await platformConnection.startSession();

  try {
    const result = await session.withTransaction(async () => {
      // Find the active tenant.
      const tenant = await Tenant.findOne({
        _id: tenantObjectId,
        status: 'active',
      })
        .select('_id name slug status createdBy')
        .session(session)
        .lean();

      if (!tenant) {
        throw new AppError('Tenant is not active or does not exist.', 404);
      }

      // Only the tenant creator can deactivate the tenant.
      if (!tenant.createdBy.equals(userObjectId)) {
        throw new AppError('Only the tenant creator can delete this tenant.', 403);
      }

      // Deactivate the tenant.
      const updatedTenant = await Tenant.findOneAndUpdate(
        {
          _id: tenantObjectId,
          status: 'active',
          createdBy: userObjectId,
        },
        {
          $set: { status: 'deactivated' },
        },
        {
          new: true,
          runValidators: true,
          session,
        },
      )
        .select('_id name slug status')
        .lean();

      if (!updatedTenant) {
        throw new AppError('Tenant is not active or does not exist.', 404);
      }

      // Revoke all remaining tenant memberships.
      await Membership.updateMany(
        {
          tenantId: tenantObjectId,
          status: { $in: ['active', 'invited', 'suspended'] },
        },
        {
          $set: { status: 'removed' },
        },
        { session },
      );

      return {
        tenantId: updatedTenant._id.toString(),
        name: updatedTenant.name,
        slug: updatedTenant.slug,
        status: updatedTenant.status,
      };
    });

    if (!result) {
      throw new AppError('Tenant deletion failed.', 500);
    }

    return result;
  } finally {
    await session.endSession();
  }
};
