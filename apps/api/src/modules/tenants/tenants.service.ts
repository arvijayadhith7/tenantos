import { buildTenantDatabaseName, ConflictError, NotFoundError } from '@tenantos/shared-utils';
import type { CreateTenantRequest } from '@tenantos/api-contracts';
import {
  getMembershipModel,
  getTenantModel,
  getTenantRegistryModel,
} from '@/models/platform/index.js';
import { jobQueue } from '@/infrastructure/queues/job-queue.js';
import { tenantProvisioningJob } from '@/jobs/tenant-provisioning.job.js';

export class TenantsService {
  async listTenants() {
    const Tenant = getTenantModel();
    return Tenant.find().sort({ createdAt: -1 }).lean();
  }

  async createTenant(ownerId: string, input: CreateTenantRequest) {
    const Tenant = getTenantModel();
    const TenantRegistry = getTenantRegistryModel();
    const Membership = getMembershipModel();

    const existing = await Tenant.findOne({ slug: input.slug.toLowerCase() });
    if (existing) {
      throw new ConflictError(`Tenant slug "${input.slug}" is already taken`);
    }

    const tenant = await Tenant.create({
      name: input.name,
      slug: input.slug.toLowerCase(),
      plan: input.plan,
      status: 'provisioning',
      ownerId,
    });

    const databaseName = buildTenantDatabaseName(tenant.slug);
    const secretRef = `TENANT_${tenant.slug.toUpperCase()}`;

    await TenantRegistry.create({
      tenantId: tenant._id,
      databaseName,
      secretRef,
      isolationMode: 'database_per_tenant',
    });

    await Membership.create({
      userId: ownerId,
      tenantId: tenant._id,
      status: 'active',
    });

    await jobQueue.enqueue(tenantProvisioningJob, {
      tenantId: String(tenant._id),
      databaseName,
      secretRef,
      ownerId,
    });

    return tenant;
  }

  async getTenantById(tenantId: string) {
    const Tenant = getTenantModel();
    const tenant = await Tenant.findById(tenantId).lean();
    if (!tenant) {
      throw new NotFoundError('Tenant not found');
    }
    return tenant;
  }
}

export const tenantsService = new TenantsService();
