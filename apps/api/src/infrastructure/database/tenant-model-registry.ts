import type { Connection, Model, Schema } from 'mongoose';
import { RoleSchema, type RoleDocument } from '@/tenant-models/role.model.js';
import { PermissionSchema, type PermissionDocument } from '@/tenant-models/permission.model.js';
import {
  RolePermissionSchema,
  type RolePermissionDocument,
} from '@/tenant-models/role-permission.model.js';
import { UserRoleSchema, type UserRoleDocument } from '@/tenant-models/user-role.model.js';
import { BrandingSchema, type BrandingDocument } from '@/tenant-models/branding.model.js';
import { ProjectSchema, type ProjectDocument } from '@/tenant-models/project.model.js';
import { SettingsSchema, type SettingsDocument } from '@/tenant-models/settings.model.js';
import {
  TenantAuditLogSchema,
  type TenantAuditLogDocument,
} from '@/tenant-models/tenant-audit-log.model.js';

export interface TenantModels {
  Role: Model<RoleDocument>;
  Permission: Model<PermissionDocument>;
  RolePermission: Model<RolePermissionDocument>;
  UserRole: Model<UserRoleDocument>;
  Branding: Model<BrandingDocument>;
  Project: Model<ProjectDocument>;
  Settings: Model<SettingsDocument>;
  TenantAuditLog: Model<TenantAuditLogDocument>;
}

/**
 * Registers tenant-specific Mongoose models strictly on the provided tenant Connection.
 * Never uses the global Mongoose model registry to guarantee database-per-tenant isolation.
 */
export function getTenantModels(connection: Connection): TenantModels {
  const getOrCreate = <T>(name: string, schema: Schema<T>): Model<T> => {
    if (connection.models[name]) {
      return connection.models[name] as Model<T>;
    }
    return connection.model<T>(name, schema) as Model<T>;
  };

  return {
    Role: getOrCreate<RoleDocument>('Role', RoleSchema),
    Permission: getOrCreate<PermissionDocument>('Permission', PermissionSchema),
    RolePermission: getOrCreate<RolePermissionDocument>('RolePermission', RolePermissionSchema),
    UserRole: getOrCreate<UserRoleDocument>('UserRole', UserRoleSchema),
    Branding: getOrCreate<BrandingDocument>('Branding', BrandingSchema),
    Project: getOrCreate<ProjectDocument>('Project', ProjectSchema),
    Settings: getOrCreate<SettingsDocument>('Settings', SettingsSchema),
    TenantAuditLog: getOrCreate<TenantAuditLogDocument>('TenantAuditLog', TenantAuditLogSchema),
  };
}
