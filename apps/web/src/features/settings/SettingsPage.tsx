import { useState, type FormEvent } from "react";
import type { SystemStateKind } from "../system/SystemStateScreen";
import type { UserProfile, Workspace } from "../../types";
import { brandingSchema } from "../../validations/schemas";

interface SettingsPageProps {
  user: UserProfile;
  activeWorkspace: Workspace;
  darkMode: boolean;
  onToggleDarkMode: (dark: boolean) => void;
  onUpdateUser: (user: UserProfile) => void;
  onUpdateWorkspace: (ws: Workspace) => void;
  onPreviewState: (kind: SystemStateKind | "skeleton") => void;
  onNotify: (tone: "success" | "error" | "info", title: string, desc?: string) => void;
}

export function SettingsPage({
  user,
  activeWorkspace,
  darkMode,
  onToggleDarkMode,
  onUpdateUser,
  onUpdateWorkspace,
  onPreviewState,
  onNotify,
}: SettingsPageProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [wsName, setWsName] = useState(activeWorkspace.name);
  const [industry, setIndustry] = useState(activeWorkspace.industry);
  const [primaryColor, setPrimaryColor] = useState(activeWorkspace.primaryColor);
  const [accentColor, setAccentColor] = useState(activeWorkspace.accentColor);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [error, setError] = useState("");

  function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (displayName.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    setError("");
    onUpdateUser({ ...user, displayName: displayName.trim() });
    onNotify("success", "Profile updated", "Personal account details saved.");
  }

  function handleSaveWorkspace(e: FormEvent) {
    e.preventDefault();
    const parsed = brandingSchema.safeParse({ name: wsName, primaryColor, accentColor });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid workspace settings");
      return;
    }
    setError("");
    onUpdateWorkspace({
      ...activeWorkspace,
      name: parsed.data.name,
      industry,
      primaryColor: parsed.data.primaryColor,
      accentColor: parsed.data.accentColor,
    });
    onNotify("success", "Workspace & branding updated", `${parsed.data.name} saved.`);
  }

  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Settings</h1>
          <p className="greeting-sub">
            Personal profile, organization branding, preferences, and security controls.
          </p>
        </div>
      </div>

      {error ? <div className="auth-error">{error}</div> : null}

      <div className="grid-2" style={{ marginBottom: "18px" }}>
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: "14px" }}>
            Personal Profile
          </h2>
          <form onSubmit={handleSaveProfile}>
            <div className="field">
              <label>Full Name</label>
              <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </div>
            <div className="field">
              <label>Work Email</label>
              <input value={user.email} disabled />
            </div>
            <button type="submit" className="btn-dark-pill">
              Save Profile
            </button>
          </form>
        </div>

        <div className="card">
          <h2 className="card-title" style={{ marginBottom: "14px" }}>
            Organization &amp; Branding Settings
          </h2>
          {user.platformRole === "Member" ? (
            <p className="card-sub" style={{ margin: 0 }}>
              Organization and branding settings are restricted to Workspace Owners and Admins.
            </p>
          ) : (
            <form onSubmit={handleSaveWorkspace}>
            <div className="grid-2">
              <div className="field">
                <label>Workspace Name</label>
                <input value={wsName} onChange={(e) => setWsName(e.target.value)} />
              </div>
              <div className="field">
                <label>Industry</label>
                <input value={industry} onChange={(e) => setIndustry(e.target.value)} />
              </div>
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Primary Color</label>
                <input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} />
              </div>
              <div className="field">
                <label>Accent Color</label>
                <input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn-dark-pill">
              Save Branding
            </button>
            </form>
          )}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: "12px" }}>
            Account Preferences
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "13.5px" }}>
            <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>Dark Mode Appearance</span>
              <input
                type="checkbox"
                checked={darkMode}
                onChange={(e) => onToggleDarkMode(e.target.checked)}
              />
            </label>
            <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>Security &amp; Invitation Email Alerts</span>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
              />
            </label>
          </div>
        </div>

        <div className="card">
          <h2 className="card-title" style={{ marginBottom: "12px" }}>
            Security Settings
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "13.5px" }}>
            <div>
              <strong>Email Verification:</strong>{" "}
              <span className="status-text-active">
                {user.emailVerified ? "Verified" : "Pending"}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>
                <strong>Two-Factor Authentication:</strong>{" "}
                {user.twoFactorEnabled ? "Enabled" : "Disabled"}
              </span>
              <button
                type="button"
                className="btn-light-pill"
                style={{ padding: "6px 12px", fontSize: "12px" }}
                onClick={() => {
                  onUpdateUser({ ...user, twoFactorEnabled: !user.twoFactorEnabled });
                  onNotify("info", "Security updated", "2FA preference updated.");
                }}
              >
                {user.twoFactorEnabled ? "Disable 2FA" : "Enable 2FA"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: "18px" }}>
        <h2 className="card-title" style={{ marginBottom: "6px" }}>
          System &amp; Resilience State Previews
        </h2>
        <p className="card-sub" style={{ marginBottom: "14px" }}>
          Preview how TenantOS handles offline, access-denied, suspended tenant, and loading states.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button type="button" className="btn-light-pill" onClick={() => onPreviewState("offline")}>
            No Internet
          </button>
          <button type="button" className="btn-light-pill" onClick={() => onPreviewState("unauthorized")}>
            403 Access Denied
          </button>
          <button type="button" className="btn-light-pill" onClick={() => onPreviewState("not-found")}>
            404 Not Found
          </button>
          <button type="button" className="btn-light-pill" onClick={() => onPreviewState("server-error")}>
            500 Server Error
          </button>
          <button type="button" className="btn-light-pill" onClick={() => onPreviewState("tenant-suspended")}>
            Suspended Tenant
          </button>
          <button type="button" className="btn-light-pill" onClick={() => onPreviewState("session-expired")}>
            Session Expired
          </button>
          <button type="button" className="btn-light-pill" onClick={() => onPreviewState("skeleton")}>
            Loading Skeleton
          </button>
        </div>
      </div>
    </div>
  );
}
