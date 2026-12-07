import { useState, type ReactNode } from "react";
import type { AppRoute, UserProfile, Workspace } from "../../types";
import {
  BarChartIcon,
  BellIcon,
  BuildingIcon,
  CalendarIcon,
  GridIcon,
  InfoIcon,
  LogOutIcon,
  MoonIcon,
  SearchIcon,
  ShieldIcon,
  SunIcon,
  UsersIcon,
} from "../Icons";

interface AppShellProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  user: UserProfile;
  workspaces: Workspace[];
  activeWorkspace: Workspace;
  onSwitchWorkspace: (workspaceId: string) => void;
  darkMode: boolean;
  onToggleDarkMode: (dark: boolean) => void;
  onLogout: () => void;
  isDemoMode: boolean;
  children: ReactNode;
}

const NAV_ITEMS: { id: AppRoute; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "workspaces", label: "Workspaces" },
  { id: "projects", label: "Projects" },
  { id: "team", label: "Team" },
  { id: "roles", label: "Roles" },
  { id: "activity", label: "Activity" },
  { id: "settings", label: "Settings" },
];

export function AppShell({
  route,
  onNavigate,
  user,
  workspaces,
  activeWorkspace,
  onSwitchWorkspace,
  darkMode,
  onToggleDarkMode,
  onLogout,
  isDemoMode,
  children,
}: AppShellProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const initials = user.displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      {/* Top Navigation Header */}
      <header className="topbar">
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            type="button"
            className="icon-circle-btn mobile-only-btn"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            ☰
          </button>
          <div className="brand-pill" onClick={() => onNavigate("overview")} style={{ cursor: "pointer" }}>
            <div className="brand-icon" style={{ background: activeWorkspace.accentColor }}>
              T
            </div>
            <span>TenantOS</span>
          </div>
        </div>

        <nav className="top-nav-pill" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`top-nav-btn ${route === item.id ? "active" : ""}`}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="topbar-right">
          <select
            className="tenant-select-pill"
            value={activeWorkspace.id}
            onChange={(e) => onSwitchWorkspace(e.target.value)}
            aria-label="Switch active workspace"
          >
            {workspaces.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="icon-circle-btn"
            title="Search projects or activity"
            onClick={() => onNavigate("activity")}
          >
            <SearchIcon />
          </button>

          <div className="dropdown-anchor">
            <button
              type="button"
              className="icon-circle-btn"
              title="Notifications"
              onClick={() => {
                setNotifOpen((v) => !v);
                setProfileOpen(false);
              }}
            >
              <BellIcon />
            </button>
            {notifOpen ? (
              <div className="dropdown-menu">
                <div className="dropdown-title">Notifications</div>
                <div className="dropdown-item-text">
                  Workspace <strong>{activeWorkspace.name}</strong> is active and isolated.
                </div>
                <div className="dropdown-item-text">
                  Role: <strong>{user.platformRole}</strong>
                </div>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            className="icon-circle-btn"
            title="Onboarding & Setup"
            onClick={() => onNavigate("onboarding")}
          >
            <InfoIcon />
          </button>

          <div className="dropdown-anchor">
            <button
              type="button"
              className="profile-pill"
              style={{ cursor: "pointer" }}
              onClick={() => {
                setProfileOpen((v) => !v);
                setNotifOpen(false);
              }}
            >
              <div className="profile-avatar">{initials}</div>
              <div className="profile-meta" style={{ textAlign: "left" }}>
                <span className="profile-name">{user.displayName}</span>
                <span className="profile-email">{user.email}</span>
              </div>
            </button>
            {profileOpen ? (
              <div className="dropdown-menu">
                <div className="dropdown-title">
                  {user.platformRole} {isDemoMode ? "· Mock Mode" : ""}
                </div>
                <button
                  type="button"
                  className="dropdown-action"
                  onClick={() => {
                    onNavigate("settings");
                    setProfileOpen(false);
                  }}
                >
                  Profile &amp; Settings
                </button>
                <button
                  type="button"
                  className="dropdown-action"
                  onClick={() => {
                    onNavigate("onboarding");
                    setProfileOpen(false);
                  }}
                >
                  Create / Join Organization
                </button>
                <button
                  type="button"
                  className="dropdown-action danger"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                >
                  Sign Out
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {mobileMenuOpen ? (
        <div className="mobile-drawer card" style={{ marginBottom: "16px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`top-nav-btn ${route === item.id ? "active" : ""}`}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="workspace-body">
        <aside className="left-rail" aria-label="Quick Rail">
          <div className="rail-group">
            <button
              type="button"
              className={`rail-btn ${!darkMode ? "active" : ""}`}
              onClick={() => onToggleDarkMode(false)}
              title="Light mode"
            >
              <SunIcon />
            </button>
            <button
              type="button"
              className={`rail-btn ${darkMode ? "active" : ""}`}
              onClick={() => onToggleDarkMode(true)}
              title="Dark mode"
            >
              <MoonIcon />
            </button>
          </div>

          <div className="rail-group">
            <button
              type="button"
              className={`rail-btn ${route === "overview" ? "active" : ""}`}
              onClick={() => onNavigate("overview")}
              title="Dashboard Overview"
            >
              <GridIcon />
            </button>
            <button
              type="button"
              className={`rail-btn ${route === "activity" ? "active" : ""}`}
              onClick={() => onNavigate("activity")}
              title="Activity & Audit Logs"
            >
              <CalendarIcon />
            </button>
            <button
              type="button"
              className={`rail-btn ${route === "workspaces" ? "active" : ""}`}
              onClick={() => onNavigate("workspaces")}
              title="Workspaces"
            >
              <BuildingIcon />
            </button>
            <button
              type="button"
              className={`rail-btn ${route === "roles" ? "active" : ""}`}
              onClick={() => onNavigate("roles")}
              title="Roles & Permissions"
            >
              <ShieldIcon />
            </button>
            <button
              type="button"
              className={`rail-btn ${route === "team" ? "active" : ""}`}
              onClick={() => onNavigate("team")}
              title="Team Management"
            >
              <UsersIcon />
            </button>
            <button
              type="button"
              className={`rail-btn ${route === "projects" ? "active" : ""}`}
              onClick={() => onNavigate("projects")}
              title="Projects"
            >
              <BarChartIcon />
            </button>
          </div>

          <div className="rail-group">
            <button type="button" className="rail-btn" title="Sign Out" onClick={onLogout}>
              <LogOutIcon />
            </button>
          </div>
        </aside>

        <main>{children}</main>
      </div>
    </div>
  );
}
