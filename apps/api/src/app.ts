import express from 'express';

import { getPlatformConnection } from './infrastructure/database/connection/platform-connection.js';
import { getTenantDatabaseConnection } from './infrastructure/database/connection/tenant-connection.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import routes from './routes/index.js';

const app = express();

// ----------------------------------------
// Global Middleware
// ----------------------------------------

app.use(
  express.json({
    limit: '1mb',
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: '1mb',
  }),
);

app.use('/api/v1', routes);
// ----------------------------------------
// Health Check
// ----------------------------------------

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'TenantOS API is running',
    timestamp: new Date().toISOString(),
  });
});

// ----------------------------------------
// Readiness Check
// ----------------------------------------

app.get('/ready', (_req, res) => {
  let platformDatabaseReady = false;
  let tenantDatabaseReady = false;

  try {
    platformDatabaseReady = getPlatformConnection().readyState === 1;
  } catch {
    platformDatabaseReady = false;
  }

  try {
    tenantDatabaseReady = getTenantDatabaseConnection().readyState === 1;
  } catch {
    tenantDatabaseReady = false;
  }

  const isReady = platformDatabaseReady && tenantDatabaseReady;

  res.status(isReady ? 200 : 503).json({
    success: isReady,
    status: isReady ? 'ready' : 'not_ready',
    checks: {
      platformDatabase: platformDatabaseReady ? 'connected' : 'disconnected',
      tenantDatabase: tenantDatabaseReady ? 'connected' : 'disconnected',
    },
    timestamp: new Date().toISOString(),
  });
});

// ----------------------------------------
// 404 Handler
// ----------------------------------------

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    timestamp: new Date().toISOString(),
  });
});

// ----------------------------------------
// Global Error Handler (Must Be Last)
// ----------------------------------------

app.use(errorMiddleware);

export default app;
