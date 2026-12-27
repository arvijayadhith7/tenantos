import pino from 'pino';

import { config } from '../../config/config.js';

const isDevelopment = config.NODE_ENV === 'development';

let hasPinoPretty = false;
if (isDevelopment) {
  try {
    require.resolve('pino-pretty');
    hasPinoPretty = true;
  } catch {
    hasPinoPretty = false;
  }
}

export const logger = pino({
  level: isDevelopment ? 'debug' : 'info',

  ...(hasPinoPretty && {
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
