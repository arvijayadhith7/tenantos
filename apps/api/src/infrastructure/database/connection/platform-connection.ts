import mongoose, { type Connection } from 'mongoose';

import { config } from '../../../config/config.js';
import { logger } from '../../logging/logger.js';

let platformConnection: Connection | null = null;
let connectionPromise: Promise<void> | null = null;

export const connectPlatformDatabase = async (): Promise<void> => {
  if (platformConnection?.readyState === 1) {
    return;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    let connection: Connection | null = null;

    try {
      connection = mongoose.createConnection(config.MONGO_URI, {
        dbName: config.PLATFORM_DB_NAME,
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
      });

      await connection.asPromise();

      platformConnection = connection;

      logger.info(
        { database: config.PLATFORM_DB_NAME },
        'Platform database connected successfully',
      );
    } catch (error) {
      if (connection) {
        try {
          await connection.close();
        } catch (cleanupError) {
          logger.error(
            { err: cleanupError, database: config.PLATFORM_DB_NAME },
            'Platform database cleanup failed',
          );
        }
      }

      platformConnection = null;

      logger.error(
        { err: error, database: config.PLATFORM_DB_NAME },
        'Platform database connection failed',
      );

      throw error;
    } finally {
      connectionPromise = null;
    }
  })();

  return connectionPromise;
};

export const getPlatformConnection = (): Connection => {
  if (!platformConnection || platformConnection.readyState !== 1) {
    throw new Error('Platform database is not connected');
  }

  return platformConnection;
};

export const disconnectPlatformDatabase = async (): Promise<void> => {
  if (connectionPromise) {
    await connectionPromise.catch(() => {});
  }

  const connection = platformConnection;

  if (!connection) {
    return;
  }

  platformConnection = null;

  await connection.close();

  logger.info({ database: config.PLATFORM_DB_NAME }, 'Platform database disconnected');
};
