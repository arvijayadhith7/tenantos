import mongoose, { type Connection } from 'mongoose';
import { databaseConfig } from '@/config/database.js';
import { logger } from '@/infrastructure/logging/logger.js';
import { secretProvider } from '@/infrastructure/secrets/secret-provider.js';

export class TenantConnectionManager {
  private readonly connections = new Map<string, Connection>();

  async getConnection(
    tenantId: string,
    secretRef: string,
    databaseName: string,
  ): Promise<Connection> {
    const existing = this.connections.get(tenantId);
    if (existing && existing.readyState === 1) {
      return existing;
    }

    const { uri } = await secretProvider.resolveTenantDbCredentials(secretRef, databaseName);

    const conn = mongoose.createConnection(uri, {
      maxPoolSize: databaseConfig.maxTenantPoolSize,
      serverSelectionTimeoutMS: databaseConfig.serverSelectionTimeoutMS,
    });

    await conn.asPromise();
    this.connections.set(tenantId, conn);
    logger.info('Established isolated tenant DB connection', { tenantId, databaseName });
    return conn;
  }

  async closeTenantConnection(tenantId: string): Promise<void> {
    const conn = this.connections.get(tenantId);
    if (conn) {
      await conn.close();
      this.connections.delete(tenantId);
    }
  }

  async closeAll(): Promise<void> {
    const entries = Array.from(this.connections.entries());
    await Promise.all(
      entries.map(async ([tenantId, conn]) => {
        await conn.close();
        this.connections.delete(tenantId);
      }),
    );
  }
}

export const tenantConnectionManager = new TenantConnectionManager();
