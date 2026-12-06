import { Router, Request, Response } from "express";
import { z } from "zod";
import { authenticate, AuthenticatedRequest } from "../../middleware/auth.middleware";
import { registerUser, loginUser, rotateRefreshToken, logoutSession } from "./auth.service";

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(2).max(100),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

authRouter.post("/register", async (req: Request, res: Response) => {
  try {
    const data = registerSchema.parse(req.body);
    const user = await registerUser(data);
    res.status(201).json({ data: user });
  } catch (err: any) {
    res.status(err.statusCode || 400).json({ error: "REGISTER_FAILED", message: err.message });
  }
});

authRouter.post("/login", async (req: Request, res: Response) => {
  try {
    const data = loginSchema.parse(req.body);
    const result = await loginUser(data);
    res.status(200).json({ data: result });
  } catch (err: any) {
    res.status(err.statusCode || 401).json({ error: "LOGIN_FAILED", message: err.message });
  }
});

authRouter.post("/refresh", async (req: Request, res: Response) => {
  try {
    const { refreshToken } = z.object({ refreshToken: z.string().min(1) }).parse(req.body);
    const tokens = await rotateRefreshToken(refreshToken);
    res.status(200).json({ data: tokens });
  } catch (err: any) {
    res.status(err.statusCode || 401).json({ error: "REFRESH_FAILED", message: err.message });
  }
});

authRouter.post("/logout", async (req: Request, res: Response) => {
  const refreshToken = req.body?.refreshToken;
  if (typeof refreshToken === "string") {
    await logoutSession(refreshToken);
  }
  res.status(200).json({ message: "Logged out" });
});

authRouter.get("/me", authenticate, (req: AuthenticatedRequest, res: Response) => {
  res.status(200).json({ data: req.user });
});