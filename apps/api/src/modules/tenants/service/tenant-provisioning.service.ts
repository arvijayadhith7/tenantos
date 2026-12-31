import { Types } from 'mongoose';

import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';
import { getTenantDatabaseConnection } from '../../../infrastructure/database/connection/tenant-connection.js';

import { getTenantModel } from '../../../models/platform/tenant.model.js';
import { getMembershipModel } from '../../../models/platform/membership.model.js';
import { getTenantRegistryModel } from '../../../models/platform/tenant-registry.model.js';

import { initializeTenantRbac } from '../../rbac/services/rbac-initialization.service.js';

import { AppError } from '../../../utils/errors/app-error.js';

interface ProvisionTenantInput {
  name: string;
  slug: string;
  userId: string;
}

interface ProvisionTenantResult {
  tenantId: string;
  name: string;
  slug: string;
  status: 'active';
  databaseName: string;
}

const TENANT_CLUSTER_SECRET_REF = 'tenant-cluster-primary';

export const provisionTenant = async ({
  name,
  slug,
  userId,
}: ProvisionTenantInput): Promise<ProvisionTenantResult> => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  const platformConnection = getPlatformConnection();

  const Tenant = getTenantModel(platformConnection);
  const Membership = getMembershipModel(platformConnection);
  const TenantRegistry = getTenantRegistryModel(platformConnection);

  const userObjectId = new Types.ObjectId(userId);

  let tenantId: Types.ObjectId | null = null;
  let membershipId: Types.ObjectId | null = null;
  let registryId: Types.ObjectId | null = null;

  try {
    // 1. Create tenant in provisioning state.
    let tenant;

    try {
      tenant = await Tenant.create({
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        status: 'provisioning',
        createdBy: userObjectId,
      });
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
        throw new AppError('A tenant with this slug already exists.', 409);
      }

      throw error;
    }

    tenantId = tenant._id;

    // 2. Create active membership for the creator.
    const membership = await Membership.create({
      userId: userObjectId,
      tenantId,
      status: 'active',
      joinedAt: new Date(),
    });

    membershipId = membership._id;

    // 3. Generate database name on the backend.
    const databaseName = `tenantos_t_${tenantId.toString()}`;

    // 4. Create tenant registry in provisioning state.
    const registry = await TenantRegistry.create({
      tenantId,
      databaseName,
      connectionSecretRef: TENANT_CLUSTER_SECRET_REF,
      status: 'provisioning',
    });

    registryId = registry._id;

    // 5. Initialize the tenant database.
    const tenantConnection = getTenantDatabaseConnection(databaseName);

    const metadataCollection = await tenantConnection.createCollection('_tenant_metadata');

    await metadataCollection.insertOne({
      tenantId,
      databaseName,
      schemaVersion: 1,
      provisionedAt: new Date(),
    });

    // 6. Initialize tenant RBAC.
    // Creates Owner, Admin and Member roles.
    // Creates system permissions and role-permission mappings.
    // Assigns Owner role to the tenant creator.
    await initializeTenantRbac(tenantConnection, userId);

    // 7. Activate registry first.
    // Tenant remains provisioning, so requests are still blocked.
    const activatedRegistry = await TenantRegistry.findByIdAndUpdate(
      registryId,
      {
        status: 'active',
        provisionedAt: new Date(),
        lastConnectedAt: new Date(),
      },
      { new: true },
    );

    if (!activatedRegistry) {
      throw new Error('Failed to activate tenant registry.');
    }

    // 8. Activate tenant last.
    const activatedTenant = await Tenant.findByIdAndUpdate(
      tenantId,
      { status: 'active' },
      { new: true },
    );

    if (!activatedTenant) {
      throw new Error('Failed to activate tenant.');
    }

    return {
      tenantId: activatedTenant._id.toString(),
      name: activatedTenant.name,
      slug: activatedTenant.slug,
      status: 'active',
      databaseName: activatedRegistry.databaseName,
    };
  } catch (error) {
    // 9. Recover incomplete provisioning.
    const cleanupOperations: Promise<unknown>[] = [];

    if (registryId) {
      cleanupOperations.push(
        TenantRegistry.updateOne({ _id: registryId }, { $set: { status: 'failed' } }),
      );
    }

    if (membershipId) {
      cleanupOperations.push(
        Membership.updateOne({ _id: membershipId }, { $set: { status: 'removed' } }),
      );
    }

    if (tenantId) {
      cleanupOperations.push(
        Tenant.updateOne({ _id: tenantId }, { $set: { status: 'deactivated' } }),
      );
    }

    await Promise.allSettled(cleanupOperations);

    throw error;
  }
};
