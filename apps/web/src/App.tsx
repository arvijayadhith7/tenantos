import { useEffect, useState } from "react";
import { apiRequest } from "./api/client";

type Screen = "login" | "register" | "dashboard";

export default function App() {
  const [screen, setScreen] = useState<Screen>(
    localStorage.getItem("accessToken") ? "dashboard" : "login"
  );
  const [tab, setTab] = useState<"overview" | "members" | "settings">("overview");
  const [tenant, setTenant] = useState("acme-corp.tenantos.com");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  useEffect(() => {
    if (screen === "dashboard") {
      apiRequest("/auth/me")
        .then(setUser)
        .catch(() => {
          localStorage.removeItem("accessToken");
          setScreen("login");
        });
    }
  }, [screen]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      setScreen("dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({ displayName, email, password }),
      });
      setScreen("login");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    const refreshToken = localStorage.getItem("refreshToken");
    await apiRequest("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    }).catch(() => {});
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setUser(null);
    setScreen("login");
  }

  if (screen === "dashboard") {
    return (
      <div className="layout">
        <aside className="sidebar">
          <div>
            <div className="brand">⚡ TenantOS</div>
            <div className="field">
              <label>Active Workspace</label>
              <select value={tenant} onChange={(e) => setTenant(e.target.value)}>
                <option value="acme-corp.tenantos.com">Acme Corp</option>
                <option value="stark-ind.tenantos.com">Stark Industries</option>
              </select>
            </div>
            <div className={`nav-item ${tab === "overview" ? "active" : ""}`} onClick={() => setTab("overview")}>
              📊 Overview
            </div>
            <div className={`nav-item ${tab === "members" ? "active" : ""}`} onClick={() => setTab("members")}>
              👥 Memberships
            </div>
            <div className={`nav-item ${tab === "settings" ? "active" : ""}`} onClick={() => setTab("settings")}>
              ⚙️ Profile Settings
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>Sign Out</button>
        </aside>

        <main className="main">
          <div className="topbar">
            <div>
              <h1>Welcome back, {user?.displayName || "Nitin"}</h1>
              <p className="sub" style={{ marginBottom: 0 }}>Workspace: {tenant}</p>
            </div>
            <span className="badge" style={{ marginBottom: 0 }}>● Active Session</span>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Platform Role</div>
              <div className="stat-value">{user?.platformRole || "user"}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Auth Status</div>
              <div className="stat-value" style={{ color: "#4ade80" }}>Verified</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Isolation Mode</div>
              <div className="stat-value">DB-per-Tenant</div>
            </div>
          </div>

          <div className="panel">
            <h2 style={{ fontSize: 18, marginBottom: 12 }}>
              {tab === "overview" && "Identity & Session Details"}
              {tab === "members" && "Tenant Membership Gate"}
              {tab === "settings" && "Account Settings"}
            </h2>
            <div><strong>Email:</strong> {user?.email}</div>
            <div><strong>User ID:</strong> {user?.id}</div>
            <div><strong>Active Domain:</strong> {tenant}</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="auth-wrap">
      <div className="card">
        <span className="badge">TenantOS SaaS</span>
        <h1>{screen === "login" ? "Sign in to TenantOS" : "Create your account"}</h1>
        <p className="sub">
          {screen === "login"
            ? "Enter your credentials to access your workspace"
            : "Register a new global identity"}
        </p>

        {error && <div className="error">{error}</div>}

        <form onSubmit={screen === "login" ? handleLogin : handleRegister}>
          {screen === "register" && (
            <div className="field">
              <label>Full Name</label>
              <input type="text" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Nitin" />
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nitin@example.com" />
          </div>
          <div className="field">
            <label>Password</label>
            <div className="pass-wrap">
  <input
    type={showPassword ? "text" : "password"}
    required
    minLength={8}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder="••••••••"
  />
  <button
    type="button"
    className="eye-btn"
    onClick={() => setShowPassword(!showPassword)}
  >
    {showPassword ? "🙈" : "👁️"}
  </button>
</div>
          </div>
          <button type="submit" disabled={loading}>
            {loading ? "Please wait..." : screen === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <div className="link-row">
          {screen === "login" ? (
            <>Don&apos;t have an account? <span onClick={() => { setError(""); setScreen("register"); }}>Register</span></>
          ) : (
            <>Already have an account? <span onClick={() => { setError(""); setScreen("login"); }}>Sign In</span></>
          )}
        </div>
      </div>
    </div>
  );
}