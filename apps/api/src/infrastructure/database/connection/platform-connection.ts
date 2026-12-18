import mongoose, { type Connection } from 'mongoose';

import { config } from '../../../config/config.js';
import { logger } from '../../logging/logger.js';

let platformConnection: Connection | null = null;

export const connectPlatformDatabase = async (): Promise<void> => {
  try {
    const connection = mongoose.createConnection(config.MONGO_URI, {
      dbName: config.PLATFORM_DB_NAME,
      serverSelectionTimeoutMS: 5000,
      maxPoolSize: 10,
    });

    await connection.asPromise();
    platformConnection = connection;
    logger.info({
      database: config.PLATFORM_DB_NAME
    }, 'Platform database connected successfully');

  } catch (error) {
    platformConnection = null;

    logger.error(
      {
        err: error, database: config.PLATFORM_DB_NAME
      },
      'Platform database connection failed',
    );

    throw error;
  }
};

export const getPlatformConnection = (): Connection => {
  if (!platformConnection || platformConnection.readyState !== 1) {
    throw new Error('Platform database is not connected');
  }
  return platformConnection;
};

export const disconnectPlatformDatabase = async (): Promise<void> => {
  if (!platformConnection) {
    return;
  }
  await platformConnection.close();
  platformConnection = null;

  logger.info({
    database: config.PLATFORM_DB_NAME
  }, 'Platform database disconnected');
};
