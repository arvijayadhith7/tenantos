import { apiRequest } from "../api/client";
import type { UserProfile } from "../types";

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user?: UserProfile;
}

/**
 * Separated API & Demo/Mock Service Layer.
 * Calls Member 1-3 backend endpoints when available; clearly indicates mock mode when offline.
 */
export const tenantosService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    return apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  async register(displayName: string, email: string, password: string): Promise<void> {
    await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({ displayName, email, password }),
    });
  },

  async getCurrentUser(): Promise<UserProfile> {
    return apiRequest("/auth/me");
  },

  async logout(refreshToken: string | null): Promise<void> {
    if (!refreshToken) return;
    await apiRequest("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
  },
};
