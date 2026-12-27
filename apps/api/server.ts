import type { Server } from 'node:http';

import app from './src/app.js';
import { config } from './src/config/config.js';
import { logger } from './src/infrastructure/logging/logger.js';

import {
  connectPlatformDatabase,
  disconnectPlatformDatabase,
} from './src/infrastructure/database/connection/platform-connection.js';

import {
  connectTenantCluster,
  disconnectTenantCluster,
} from './src/infrastructure/database/connection/tenant-connection.js';

// ----------------------------------------
// Server State
// ----------------------------------------

let httpServer: Server | null = null;
let isShuttingDown = false;
let shutdownPromise: Promise<void> | null = null;
let startupPromise: Promise<void> | null = null;

const SHUTDOWN_TIMEOUT = 10_000;

// ----------------------------------------
// Start HTTP Server
// ----------------------------------------

const startHttpServer = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    const server = app.listen(config.PORT);

    const handleError = (error: Error): void => {
      server.removeListener('listening', handleListening);
      reject(error);
    };

    const handleListening = (): void => {
      server.removeListener('error', handleError);

      httpServer = server;

      logger.info(
        {
          port: config.PORT,
          environment: config.NODE_ENV,
        },
        'TenantOS API is running',
      );

      resolve();
    };

    server.once('error', handleError);
    server.once('listening', handleListening);
  });
};

// ----------------------------------------
// Stop HTTP Server
// ----------------------------------------

const stopHttpServer = async (): Promise<void> => {
  const server = httpServer;

  if (!server) {
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => {
      logger.warn('HTTP shutdown timeout reached. Closing remaining connections.');

      server.closeAllConnections();
    }, SHUTDOWN_TIMEOUT);

    server.close((error) => {
      clearTimeout(timeout);

      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });

  httpServer = null;

  logger.info('HTTP server closed');
};

// ----------------------------------------
// Graceful Shutdown
// ----------------------------------------

const shutdown = (signal: string): Promise<void> => {
  if (shutdownPromise) {
    return shutdownPromise;
  }

  isShuttingDown = true;

  logger.info({ signal }, 'Signal received. Starting graceful shutdown.');

  shutdownPromise = (async () => {
    // Wait for startup to finish before disconnecting databases.
    if (startupPromise) {
      await startupPromise.catch(() => {});
    }

    // Stop HTTP requests first.
    try {
      await stopHttpServer();
    } catch (error) {
      logger.error({ err: error }, 'HTTP server shutdown failed');
      process.exitCode = 1;
    }

    // Attempt both database cleanups independently.
    const results = await Promise.allSettled([
      disconnectTenantCluster(),
      disconnectPlatformDatabase(),
    ]);

    for (const result of results) {
      if (result.status === 'rejected') {
        logger.error({ err: result.reason }, 'Database shutdown failed');

        process.exitCode = 1;
      }
    }

    logger.info('TenantOS shutdown completed');
  })();

  return shutdownPromise;
};

// ----------------------------------------
// Process Signal Handlers
// ----------------------------------------

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

// ----------------------------------------
// Application Startup
// ----------------------------------------

const startServer = async (): Promise<void> => {
  try {
    logger.info('Starting TenantOS API...');

    // Step 1: Connect Platform Database
    await connectPlatformDatabase();

    if (isShuttingDown) {
      return;
    }

    // Step 2: Connect Tenant Cluster
    await connectTenantCluster();

    if (isShuttingDown) {
      return;
    }

    // Step 3: Start HTTP Server
    await startHttpServer();

    if (isShuttingDown && httpServer) {
      await stopHttpServer();
      return;
    }

    logger.info('TenantOS startup completed');
  } catch (error) {
    logger.fatal({ err: error }, 'TenantOS startup failed');

    process.exitCode = 1;

    // Clean up any successfully established connections.
    const results = await Promise.allSettled([
      disconnectTenantCluster(),
      disconnectPlatformDatabase(),
    ]);

    for (const result of results) {
      if (result.status === 'rejected') {
        logger.error({ err: result.reason }, 'Startup cleanup failed');
      }
    }
  }
};

// ----------------------------------------
// Bootstrap Application
// ----------------------------------------

startupPromise = startServer();
