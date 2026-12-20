import 'dotenv/config';

import app from './app.js';
import { connectPlatformDatabase } from './infrastructure/database/connection/platform-connection.js';
import { connectTenantCluster } from './infrastructure/database/connection/tenant-connection.js';

const PORT = Number(process.env.PORT ?? 4000);

async function startServer() {
  try {
    // Connect platform database
    await connectPlatformDatabase();

    // Connect tenant database
    await connectTenantCluster();

    // Start API server
    app.listen(PORT, () => {
      console.log(`TenantOS API running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start TenantOS API:', error);
    process.exit(1);
  }
}

void startServer();