import "dotenv/config";
import { createApp } from "./app";
import { connectPlatformDB } from "./infrastructure/database/platform-connection";

const PORT = process.env.PORT || 4000;

async function startServer() {
  await connectPlatformDB();

  const app = createApp();

  app.listen(PORT, () => {
    console.log(`TenantOS API running on port ${PORT}`);
  });
}

startServer();