
import express from "express";
import cors from "cors";
import helmet from "helmet";
import userRoutes from "./modules/users/user.routes";
import { authMiddleware } from "./middlewares/auth.middleware";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/users", userRoutes);

  // Protected API
  app.get("/api/protected", authMiddleware, (_req, res) => {
    res.json({
      message: "Access granted! JWT authentication successful.",
    });
  });

  return app;
}
