import { useEffect, useState, type FormEvent } from "react";
import type { RestaurantTenant, UserProfile } from "../../types";
import { restaurantSchema } from "../../validations/schemas";
import type { SystemStateKind } from "../system/SystemStateScreen";

interface SettingsPageProps {
  user: UserProfile;
  activeRestaurant: RestaurantTenant;
  darkMode: boolean;
  onToggleDarkMode: (dark: boolean) => void;
  onUpdateUser: (user: UserProfile) => void;
  onUpdateRestaurant: (tenant: RestaurantTenant) => void;
  onResetDemoData: () => void;
  onPreviewState: (kind: SystemStateKind | "skeleton") => void;
  onNotify: (tone: "success" | "error" | "info", title: string, desc?: string) => void;
}

export function SettingsPage({
  user,
  activeRestaurant,
  darkMode,
  onToggleDarkMode,
  onUpdateUser,
  onUpdateRestaurant,
  onResetDemoData,
  onPreviewState,
  onNotify,
}: SettingsPageProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [name, setName] = useState(activeRestaurant.name);
  const [address, setAddress] = useState(activeRestaurant.address);
  const [phone, setPhone] = useState(activeRestaurant.phone);
  const [email, setEmail] = useState(activeRestaurant.email);
  const [logoUrl, setLogoUrl] = useState(activeRestaurant.logoUrl ?? "");
  const [accentColor, setAccentColor] = useState(activeRestaurant.accentColor);
  const [taxRatePct, setTaxRatePct] = useState(activeRestaurant.taxRatePct);
  const [error, setError] = useState("");

  useEffect(() => {
    setName(activeRestaurant.name);
    setAddress(activeRestaurant.address);
    setPhone(activeRestaurant.phone);
    setEmail(activeRestaurant.email);
    setLogoUrl(activeRestaurant.logoUrl ?? "");
    setAccentColor(activeRestaurant.accentColor);
    setTaxRatePct(activeRestaurant.taxRatePct);
  }, [activeRestaurant]);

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

  function handleSaveRestaurant(e: FormEvent) {
    e.preventDefault();
    const parsed = restaurantSchema.safeParse({
      name,
      subdomain: activeRestaurant.subdomain,
      address,
      phone,
      email,
      primaryColor: activeRestaurant.primaryColor,
      accentColor,
      taxRatePct,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid restaurant settings");
      return;
    }
    setError("");
    onUpdateRestaurant({
      ...activeRestaurant,
      name: parsed.data.name,
      address: parsed.data.address,
      phone: parsed.data.phone,
      email: parsed.data.email,
      logoUrl: logoUrl || undefined,
      accentColor: parsed.data.accentColor,
      taxRatePct: parsed.data.taxRatePct,
    });
    onNotify("success", "Restaurant settings saved", `${parsed.data.name} branding & tax updated.`);
  }

  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Restaurant Settings</h1>
          <p className="greeting-sub">
            Profile, dynamic white-label branding, GST/tax configuration, and resilience previews.
          </p>
        </div>
      </div>

      {error ? <div className="auth-error">{error}</div> : null}

      <div className="grid-2" style={{ marginBottom: "18px" }}>
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: "14px" }}>
            Personal Profile &amp; Preferences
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
            <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", fontSize: "13.5px" }}>
              <span>Dark Mode Appearance</span>
              <input
                type="checkbox"
                checked={darkMode}
                onChange={(e) => onToggleDarkMode(e.target.checked)}
              />
            </label>
            <button type="submit" className="btn-dark-pill">
              Save Profile
            </button>
          </form>
        </div>

        <div className="card">
          <h2 className="card-title" style={{ marginBottom: "14px" }}>
            Restaurant Branding &amp; Tax Settings
          </h2>
          {user.platformRole !== "Owner" ? (
            <p className="card-sub" style={{ margin: 0 }}>
              Restaurant branding and tax settings are restricted to Owners.
            </p>
          ) : (
            <form onSubmit={handleSaveRestaurant}>
              <div className="grid-2">
                <div className="field">
                  <label>Restaurant Name</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="field">
                  <label>Accent Color (Hex)</label>
                  <input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} />
                </div>
              </div>
              <div className="grid-2">
                <div className="field">
                  <label>Contact Phone</label>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div className="field">
                  <label>GST / Tax (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={taxRatePct}
                    onChange={(e) => setTaxRatePct(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="field">
                <label>Address</label>
                <input value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>
              <div className="field">
                <label>Logo URL (optional)</label>
                <input value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="https://..." />
              </div>
              <button type="submit" className="btn-dark-pill">
                Save Restaurant Settings
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="card">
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
          <button type="button" className="btn-danger-pill" onClick={onResetDemoData}>
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
}
