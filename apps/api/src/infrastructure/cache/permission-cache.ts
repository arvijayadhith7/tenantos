import { getRedisClient } from '@/config/redis.js';
import { logger } from '@/infrastructure/logging/logger.js';

const PERMISSION_TTL_SECONDS = 300;

export class PermissionCache {
  private buildKey(tenantId: string, userId: string): string {
    return `tenant:${tenantId}:user:${userId}:permissions`;
  }

  async getPermissions(tenantId: string, userId: string): Promise<string[] | null> {
    try {
      const redis = getRedisClient();
      if (redis.status !== 'ready') return null;
      const raw = await redis.get(this.buildKey(tenantId, userId));
      return raw ? (JSON.parse(raw) as string[]) : null;
    } catch (err) {
      logger.warn('PermissionCache read failed; falling back to DB', {
        tenantId,
        userId,
        error: err instanceof Error ? err.message : String(err),
      });
      return null;
    }
  }

  async setPermissions(tenantId: string, userId: string, permissions: string[]): Promise<void> {
    try {
      const redis = getRedisClient();
      if (redis.status !== 'ready') return;
      await redis.set(
        this.buildKey(tenantId, userId),
        JSON.stringify(permissions),
        'EX',
        PERMISSION_TTL_SECONDS,
      );
    } catch (err) {
      logger.warn('PermissionCache write failed', {
        tenantId,
        userId,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  async invalidateUser(tenantId: string, userId: string): Promise<void> {
    try {
      const redis = getRedisClient();
      if (redis.status !== 'ready') return;
      await redis.del(this.buildKey(tenantId, userId));
    } catch {
      // Non-fatal cache invalidation error
    }
  }
}

export const permissionCache = new PermissionCache();
