import type { NextFunction, Request, Response } from 'express';
import { ForbiddenError, UnauthorizedError } from '@tenantos/shared-utils';
import { permissionCache } from '@/infrastructure/cache/permission-cache.js';
import { getTenantModels } from '@/infrastructure/database/tenant-model-registry.js';

export function requirePermission(requiredPermission: string) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        next(new UnauthorizedError('Authentication required'));
        return;
      }

      if (req.user.isPlatformAdmin) {
        next();
        return;
      }

      if (!req.tenantContext) {
        next(new ForbiddenError('Tenant context is required for RBAC authorization'));
        return;
      }

      const { tenantId, connection } = req.tenantContext;
      const userId = req.user.sub;

      let permissions = await permissionCache.getPermissions(tenantId, userId);

      if (!permissions) {
        const models = getTenantModels(connection);
        const userRoles = await models.UserRole.find({ userId }).lean();
        const roleIds = userRoles.map((ur) => ur.roleId);

        if (roleIds.length === 0) {
          permissions = [];
        } else {
          const rolePerms = await models.RolePermission.find({
            roleId: { $in: roleIds },
          }).lean();
          const permIds = rolePerms.map((rp) => rp.permissionId);
          const permDocs = await models.Permission.find({ _id: { $in: permIds } }).lean();
          permissions = permDocs.map((p) => p.key);
        }

        await permissionCache.setPermissions(tenantId, userId, permissions);
      }

      const allowed =
        permissions.includes('*:*') || permissions.includes(requiredPermission.toLowerCase());

      if (!allowed) {
        next(new ForbiddenError(`Missing required permission: ${requiredPermission}`));
        return;
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}
