import mongoose, { type Connection } from 'mongoose';

import { config } from '../../../config/config.js';
import { logger } from '../../logging/logger.js';

let tenantClusterConnection: Connection | null = null;
let tenantClusterConnectionPromise: Promise<Connection> | null = null;
let isTenantClusterShuttingDown = false;
let tenantClusterDisconnectPromise: Promise<void> | null = null;

export const connectTenantCluster = async (): Promise<void> => {
  if (isTenantClusterShuttingDown) {
    throw new Error('Tenant cluster is shutting down');
  }

  // Reuse an already-established connection.
  if (tenantClusterConnection?.readyState === 1) {
    return;
  }

  // Reuse an ongoing connection attempt.
  if (tenantClusterConnectionPromise) {
    await tenantClusterConnectionPromise;

    if (isTenantClusterShuttingDown) {
      throw new Error('Tenant cluster is shutting down');
    }

    const activeConnection = tenantClusterConnection;

    if (!activeConnection || activeConnection.readyState !== 1) {
      throw new Error('Tenant cluster connection is not available');
    }

    return;
  }

  const connection = mongoose.createConnection(config.MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 20,
  });

  tenantClusterConnectionPromise = connection.asPromise();

  try {
    await tenantClusterConnectionPromise;

    if (isTenantClusterShuttingDown) {
      throw new Error('Tenant cluster is shutting down');
    }

    tenantClusterConnection = connection;

    logger.info('Tenant MongoDB cluster connected successfully');
  } catch (error) {
    tenantClusterConnection = null;

    logger.error({ err: error }, 'Tenant MongoDB cluster connection failed');

    await connection.close().catch(() => {});

    throw error;
  } finally {
    tenantClusterConnectionPromise = null;
  }
};

// Returns the shared MongoDB cluster connection.
export const getTenantClusterConnection = (): Connection => {
  if (isTenantClusterShuttingDown) {
    throw new Error('Tenant cluster is shutting down');
  }

  if (!tenantClusterConnection || tenantClusterConnection.readyState !== 1) {
    throw new Error('Tenant cluster is not connected');
  }

  return tenantClusterConnection;
};

// Returns a database-specific connection.
// databaseName must come from a backend-verified TenantRegistry record.
export const getTenantDatabaseConnection = (databaseName: string): Connection => {
  if (isTenantClusterShuttingDown) {
    throw new Error('Tenant cluster is shutting down');
  }

  if (!tenantClusterConnection || tenantClusterConnection.readyState !== 1) {
    throw new Error('Tenant cluster is not connected');
  }

  if (!/^tenantos_t_[a-f0-9]+$/.test(databaseName)) {
    throw new Error('Invalid tenant database name');
  }

  return tenantClusterConnection.useDb(databaseName, {
    useCache: true,
  });
};

export const disconnectTenantCluster = (): Promise<void> => {
  // Reuse existing shutdown operation.
  if (tenantClusterDisconnectPromise) {
    return tenantClusterDisconnectPromise;
  }

  // Prevent new database connections.
  isTenantClusterShuttingDown = true;

  tenantClusterDisconnectPromise = (async () => {
    // Wait for an ongoing connection attempt.
    if (tenantClusterConnectionPromise) {
      await tenantClusterConnectionPromise.catch(() => {});
    }

    if (!tenantClusterConnection) {
      return;
    }

    const connection = tenantClusterConnection;

    // Clear reference before closing.
    tenantClusterConnection = null;

    await connection.close();

    logger.info('Tenant MongoDB cluster disconnected');
  })();

  return tenantClusterDisconnectPromise;
};
