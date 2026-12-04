import crypto from 'node:crypto';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { corsOptions } from '@/config/cors.js';
import { errorMiddleware } from '@/middleware/error.middleware.js';
import { rootRouter } from '@/routes/index.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(express.json({ limit: '1mb' }));

  app.use((req, res, next) => {
    const requestId = (req.headers['x-request-id'] as string | undefined) ?? crypto.randomUUID();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    next();
  });

  app.use(rootRouter);
  app.use(errorMiddleware);

  return app;
}
