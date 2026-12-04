import mongoose, { type Connection } from 'mongoose';
import { databaseConfig } from '@/config/database.js';
import { logger } from '@/infrastructure/logging/logger.js';

let platformConnection: Connection | null = null;

export async function connectPlatformDatabase(): Promise<Connection> {
  if (platformConnection && platformConnection.readyState === 1) {
    return platformConnection;
  }

  platformConnection = mongoose.createConnection(databaseConfig.platformUri, {
    serverSelectionTimeoutMS: databaseConfig.serverSelectionTimeoutMS,
  });

  await platformConnection.asPromise();
  logger.info('Connected to Global Platform MongoDB');
  return platformConnection;
}

export function getPlatformConnection(): Connection {
  if (!platformConnection) {
    platformConnection = mongoose.createConnection(databaseConfig.platformUri, {
      serverSelectionTimeoutMS: databaseConfig.serverSelectionTimeoutMS,
    });
  }
  return platformConnection;
}

export async function closePlatformDatabase(): Promise<void> {
  if (platformConnection) {
    await platformConnection.close();
    platformConnection = null;
    logger.info('Closed Global Platform MongoDB connection');
  }
}
