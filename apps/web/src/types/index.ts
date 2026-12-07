export type AppRoute =
  | "overview"
  | "workspaces"
  | "projects"
  | "team"
  | "roles"
  | "activity"
  | "settings"
  | "onboarding";

export type AuthScreen =
  | "login"
  | "signup"
  | "forgot-password"
  | "reset-password"
  | "verify-email";

export type RoleName = "Owner" | "Admin" | "Member";

export type ProjectStatus = "Active" | "In Progress" | "Completed" | "Archived";

export type WorkspacePlan = "Starter" | "Growth" | "Enterprise";

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  platformRole: RoleName;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  plan: WorkspacePlan;
  status: "Active" | "Inactive";
  memberCount: number;
  projectCount: number;
  storageUsedGb: number;
  storageLimitGb: number;
  primaryColor: string;
  accentColor: string;
  industry: string;
}

export interface ProjectItem {
  id: string;
  workspaceId: string;
  key: string;
  name: string;
  description: string;
  status: ProjectStatus;
  ownerName: string;
  updatedAt: string;
  progressPct: number;
}

export interface TeamMember {
  id: string;
  workspaceId: string;
  name: string;
  email: string;
  role: RoleName;
  status: "Active" | "Suspended";
  permissions: string[];
  joinedAt: string;
}

export interface PendingInvitation {
  id: string;
  workspaceId: string;
  email: string;
  role: RoleName;
  invitedBy: string;
  sentAt: string;
  token: string;
}

export interface ActivityLog {
  id: string;
  workspaceId: string;
  actorName: string;
  actorEmail: string;
  category: "Workspace" | "User" | "Project" | "Security";
  action: string;
  description: string;
  status: "Completed" | "Pending" | "In Progress";
  date: string;
}

export interface ToastMessage {
  id: string;
  tone: "success" | "error" | "info";
  title: string;
  description?: string;
}
