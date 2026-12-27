import { useState, type ReactNode } from "react";
import { ROLE_PERMISSION_MATRIX } from "../../services/mockData";
import type { AppRoute, PermissionKey, RestaurantTenant, UserProfile } from "../../types";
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
  ZapIcon,
} from "../Icons";

interface AppShellProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  user: UserProfile;
  restaurants: RestaurantTenant[];
  activeRestaurant: RestaurantTenant;
  onSwitchRestaurant: (tenantId: string) => void;
  darkMode: boolean;
  onToggleDarkMode: (dark: boolean) => void;
  onLogout: () => void;
  isDemoMode: boolean;
  children: ReactNode;
}

interface NavItem {
  id: AppRoute;
  label: string;
  requiredPerm?: PermissionKey;
}

const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Dashboard" },
  { id: "pos", label: "Quick POS", requiredPerm: "billing:create" },
  { id: "menu", label: "Menu" },
  { id: "orders", label: "Orders" },
  { id: "billing", label: "Billing", requiredPerm: "billing:view" },
  { id: "reports", label: "Reports", requiredPerm: "reports:view" },
];

const MOBILE_EXTRA_ITEMS: NavItem[] = [
  { id: "team", label: "Team", requiredPerm: "users:manage" },
  { id: "roles", label: "Roles" },
  { id: "activity", label: "Audit", requiredPerm: "reports:view" },
  { id: "settings", label: "Settings" },
];

export function AppShell({
  route,
  onNavigate,
  user,
  restaurants,
  activeRestaurant,
  onSwitchRestaurant,
  darkMode,
  onToggleDarkMode,
  onLogout,
  isDemoMode,
  children,
}: AppShellProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const userPerms = ROLE_PERMISSION_MATRIX[user.platformRole];
  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !item.requiredPerm || userPerms.includes(item.requiredPerm)
  );

  const initials = user.displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const brandInitial = activeRestaurant.name.slice(0, 1).toUpperCase();

  return (
    <div className="app-shell">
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
          <div
            className="brand-pill"
            onClick={() => onNavigate("overview")}
            style={{ cursor: "pointer" }}
          >
            {activeRestaurant.logoUrl ? (
              <img
                src={activeRestaurant.logoUrl}
                alt={`${activeRestaurant.name} logo`}
                style={{ width: "34px", height: "34px", borderRadius: "50%", objectFit: "cover" }}
              />
            ) : (
              <div className="brand-icon" style={{ background: activeRestaurant.accentColor }}>
                {brandInitial}
              </div>
            )}
            <div>
              <div style={{ lineHeight: 1.1 }}>{activeRestaurant.name}</div>
              <div style={{ fontSize: "10.5px", fontWeight: 500, color: "var(--text-secondary)" }}>
                {activeRestaurant.subdomain}.tenantos.com
              </div>
            </div>
          </div>
        </div>

        <nav className="top-nav-pill" aria-label="Primary Navigation">
          {visibleNavItems.map((item) => (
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
            value={activeRestaurant.id}
            onChange={(e) => onSwitchRestaurant(e.target.value)}
            aria-label="Switch active restaurant"
          >
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="icon-circle-btn"
            title="Search Audit Logs"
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
                <div className="dropdown-title">Restaurant Alerts</div>
                <div className="dropdown-item-text">
                  Active tenant: <strong>{activeRestaurant.name}</strong>
                </div>
                <div className="dropdown-item-text">
                  Signed in as: <strong>{user.platformRole}</strong>
                </div>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            className="icon-circle-btn"
            title="Restaurant Onboarding"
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
                <span className="profile-email">
                  {user.platformRole} {isDemoMode ? "· Demo" : ""}
                </span>
              </div>
            </button>
            {profileOpen ? (
              <div className="dropdown-menu">
                <div className="dropdown-title">{user.email}</div>
                <button
                  type="button"
                  className="dropdown-action"
                  onClick={() => {
                    onNavigate("roles");
                    setProfileOpen(false);
                  }}
                >
                  RBAC Role Switcher ({user.platformRole})
                </button>
                <button
                  type="button"
                  className="dropdown-action"
                  onClick={() => {
                    onNavigate("settings");
                    setProfileOpen(false);
                  }}
                >
                  Restaurant Settings
                </button>
                <button
                  type="button"
                  className="dropdown-action"
                  onClick={() => {
                    onNavigate("onboarding");
                    setProfileOpen(false);
                  }}
                >
                  Create / Join Restaurant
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
            {[...visibleNavItems, ...MOBILE_EXTRA_ITEMS.filter((i) => !i.requiredPerm || userPerms.includes(i.requiredPerm))].map((item) => (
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
              title="Dashboard"
            >
              <GridIcon />
            </button>
            <button
              type="button"
              className={`rail-btn ${route === "pos" ? "active" : ""}`}
              onClick={() => onNavigate("pos")}
              title="Quick Billing POS"
            >
              <ZapIcon />
            </button>
            <button
              type="button"
              className={`rail-btn ${route === "orders" ? "active" : ""}`}
              onClick={() => onNavigate("orders")}
              title="Orders"
            >
              <CalendarIcon />
            </button>
            <button
              type="button"
              className={`rail-btn ${route === "menu" ? "active" : ""}`}
              onClick={() => onNavigate("menu")}
              title="Menu Management"
            >
              <BuildingIcon />
            </button>
            <button
              type="button"
              className={`rail-btn ${route === "roles" ? "active" : ""}`}
              onClick={() => onNavigate("roles")}
              title="Roles & RBAC"
            >
              <ShieldIcon />
            </button>
            <button
              type="button"
              className={`rail-btn ${route === "team" ? "active" : ""}`}
              onClick={() => onNavigate("team")}
              title="Team"
            >
              <UsersIcon />
            </button>
            <button
              type="button"
              className={`rail-btn ${route === "reports" ? "active" : ""}`}
              onClick={() => onNavigate("reports")}
              title="Reports"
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
