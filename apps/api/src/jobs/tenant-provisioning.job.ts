import { tenantConnectionManager } from '@/infrastructure/database/tenant-connection-manager.js';
import { getTenantModels } from '@/infrastructure/database/tenant-model-registry.js';
import { logger } from '@/infrastructure/logging/logger.js';
import type { JobHandler } from '@/infrastructure/queues/job-queue.js';
import { getTenantModel, getTenantRegistryModel } from '@/models/platform/index.js';

export interface TenantProvisioningPayload {
  tenantId: string;
  databaseName: string;
  secretRef: string;
  ownerId: string;
}

export const tenantProvisioningJob: JobHandler<TenantProvisioningPayload> = {
  name: 'tenant-provisioning',
  async handle(payload) {
    const conn = await tenantConnectionManager.getConnection(
      payload.tenantId,
      payload.secretRef,
      payload.databaseName,
    );
    const models = getTenantModels(conn);

    const adminRole = await models.Role.findOneAndUpdate(
      { name: 'Owner' },
      { name: 'Owner', description: 'Full tenant administrative access', isSystem: true },
      { upsert: true, new: true },
    );

    const wildcardPerm = await models.Permission.findOneAndUpdate(
      { key: '*:*' },
      { key: '*:*', resource: '*', action: '*', description: 'Full wildcard access' },
      { upsert: true, new: true },
    );

    await models.RolePermission.findOneAndUpdate(
      { roleId: adminRole._id, permissionId: wildcardPerm._id },
      { roleId: adminRole._id, permissionId: wildcardPerm._id },
      { upsert: true },
    );

    await models.UserRole.findOneAndUpdate(
      { userId: payload.ownerId, roleId: adminRole._id },
      { userId: payload.ownerId, roleId: adminRole._id },
      { upsert: true },
    );

    const Tenant = getTenantModel();
    const TenantRegistry = getTenantRegistryModel();
    await Tenant.findByIdAndUpdate(payload.tenantId, { status: 'active' });
    await TenantRegistry.findOneAndUpdate(
      { tenantId: payload.tenantId },
      { provisionedAt: new Date() },
    );

    logger.info('Provisioned isolated tenant database', {
      tenantId: payload.tenantId,
      databaseName: payload.databaseName,
    });
  },
};
