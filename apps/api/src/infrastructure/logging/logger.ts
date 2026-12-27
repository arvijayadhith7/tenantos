import pino from 'pino';

import { config } from '../../config/config.js';

const isDevelopment = config.NODE_ENV === 'development';

export const logger = pino({
  level: isDevelopment ? 'debug' : 'info',

  ...(isDevelopment && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname',
      },
    },
  }),

  base: {
    service: 'tenantos-api',
    environment: config.NODE_ENV,
  },

  timestamp: pino.stdTimeFunctions.isoTime,
});
