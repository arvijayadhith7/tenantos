import { apiRequest } from "../api/client";
import type { RoleName, UserProfile } from "../types";

export interface LoginResult {
  accessToken: string;
  refreshToken?: string;
  user?: {
    id: string;
    email: string;
    name?: string;
    displayName?: string;
    platformRole?: string;
    status?: string;
    emailVerified?: boolean;
  };
}

export interface BackendMembership {
  _id?: string;
  id?: string;
  tenantId: string;
  userId: string;
  membershipType: RoleName | string;
  status: "active" | "invited" | "suspended";
}

export interface MembershipVerifyResult {
  active: boolean;
  membershipType: RoleName | string;
}

/**
 * Centralized API Service Layer aligned with apps/api/src/modules/{auth,users,memberships}.
 * Auth tokens do NOT assume tenantId; tenant membership is verified separately.
 */
export const tenantosService = {
  async login(email: string, password: string): Promise<LoginResult> {
    return apiRequest<LoginResult>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  async register(displayName: string, email: string, password: string): Promise<UserProfile> {
    return apiRequest<UserProfile>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name: displayName, email, password }),
    });
  },

  async getCurrentUser(): Promise<UserProfile> {
    const raw = await apiRequest<{
      id: string;
      email: string;
      displayName: string;
      platformRole?: string;
      emailVerified?: boolean;
    }>("/auth/me");

    const role: RoleName =
      raw.platformRole === "Manager" || raw.platformRole === "Waiter"
        ? raw.platformRole
        : "Owner";

    return {
      id: raw.id,
      email: raw.email,
      displayName: raw.displayName,
      platformRole: role,
      emailVerified: raw.emailVerified ?? true,
      twoFactorEnabled: false,
    };
  },

  async updateProfile(body: { displayName?: string }): Promise<UserProfile> {
    return apiRequest<UserProfile>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },

  async getMyMemberships(): Promise<BackendMembership[]> {
    return apiRequest<BackendMembership[]>("/memberships/my");
  },

  async verifyTenantMembership(tenantId: string): Promise<MembershipVerifyResult> {
    return apiRequest<MembershipVerifyResult>(`/memberships/verify/${encodeURIComponent(tenantId)}`);
  },

  async logout(refreshToken: string | null): Promise<void> {
    await apiRequest("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken: refreshToken ?? "" }),
    });
  },
};
