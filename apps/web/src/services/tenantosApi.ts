import type {
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  SwitchWorkspaceRequest,
  UpdateBrandingRequest,
  UpdateProfileRequest,
  CreateRoleRequest,
  CreateTenantRequest,
} from '@tenantos/api-contracts';
import type {
  ApiResponse,
  AuditLogEntry,
  PermissionItem,
  PlatformUser,
  RoleSummary,
  TenantBranding,
  TenantSummary,
  WorkspaceMembership,
} from '@tenantos/shared-types';
import { apiClient } from './apiClient';

export interface AuthSessionPayload {
  user: PlatformUser;
  accessToken: string;
}

export const tenantosApi = {
  // Member 1 — Auth & Memberships
  register: (body: RegisterRequest) =>
    apiClient.post<ApiResponse<AuthSessionPayload>>('/auth/register', body),
  login: (body: LoginRequest) =>
    apiClient.post<ApiResponse<AuthSessionPayload>>('/auth/login', body),
  logout: () => apiClient.post<ApiResponse<null>>('/auth/logout'),
  forgotPassword: (body: ForgotPasswordRequest) =>
    apiClient.post<ApiResponse<{ sent: boolean }>>('/auth/forgot-password', body),
  getCurrentUser: () => apiClient.get<ApiResponse<PlatformUser>>('/users/me'),
  updateProfile: (body: UpdateProfileRequest) =>
    apiClient.patch<ApiResponse<PlatformUser>>('/users/me', body),
  listMyWorkspaces: () =>
    apiClient.get<ApiResponse<WorkspaceMembership[]>>('/memberships/me'),
  switchWorkspace: (body: SwitchWorkspaceRequest) =>
    apiClient.post<ApiResponse<{ accessToken: string; tenant: TenantSummary }>>(
      '/auth/switch-tenant',
      body,
    ),

  // Member 2 — Tenants & Branding
  listTenants: () => apiClient.get<ApiResponse<TenantSummary[]>>('/tenants'),
  createTenant: (body: CreateTenantRequest) =>
    apiClient.post<ApiResponse<TenantSummary>>('/tenants', body),
  getBranding: () => apiClient.get<ApiResponse<TenantBranding>>('/branding'),
  updateBranding: (body: UpdateBrandingRequest) =>
    apiClient.put<ApiResponse<TenantBranding>>('/branding', body),
  listTenantUsers: () => apiClient.get<ApiResponse<PlatformUser[]>>('/users'),

  // Member 3 — RBAC & Audit
  listRoles: () => apiClient.get<ApiResponse<RoleSummary[]>>('/rbac/roles'),
  createRole: (body: CreateRoleRequest) =>
    apiClient.post<ApiResponse<RoleSummary>>('/rbac/roles', body),
  listPermissions: () => apiClient.get<ApiResponse<PermissionItem[]>>('/rbac/permissions'),
  listAuditLogs: () => apiClient.get<ApiResponse<AuditLogEntry[]>>('/audit/logs'),
};
