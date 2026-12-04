import { env } from '@/config/env.js';
import { closeRedisClient } from '@/config/redis.js';
import {
  closePlatformDatabase,
  connectPlatformDatabase,
} from '@/infrastructure/database/platform-connection.js';
import { tenantConnectionManager } from '@/infrastructure/database/tenant-connection-manager.js';
import { logger } from '@/infrastructure/logging/logger.js';
import { createApp } from './app.js';

async function bootstrap() {
  try {
    await connectPlatformDatabase();
  } catch (err) {
    logger.warn('Platform MongoDB not reachable at startup; continuing in degraded mode', {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(`${env.APP_NAME} API listening on port ${env.PORT}`, { env: env.NODE_ENV });
  });

  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down gracefully`);
    server.close(async () => {
      await Promise.all([
        tenantConnectionManager.closeAll(),
        closePlatformDatabase(),
        closeRedisClient(),
      ]);
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void bootstrap();
