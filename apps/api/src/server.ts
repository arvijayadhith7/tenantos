import "dotenv/config";
import { createApp } from "./app";
import { connectPlatformDB } from "./infrastructure/database/platform-connection";

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.PLATFORM_MONGO_URI || "mongodb://127.0.0.1:27017/tenantos_platform";

async function start() {
  await connectPlatformDB(MONGO_URI);
  const app = createApp();
  app.listen(PORT, () => console.log(`TenantOS API running on port ${PORT}`));
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});