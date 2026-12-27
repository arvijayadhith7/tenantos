import { useEffect, useState } from "react";
import { ShieldIcon } from "../../components/Icons";
import { tenantosService, type BackendMembership } from "../../services/tenantosService";
import type { RestaurantTenant, UserProfile } from "../../types";

interface WorkspaceGatePageProps {
  user: UserProfile;
  restaurants: RestaurantTenant[];
  isDemoMode: boolean;
  onVerifiedSelect: (tenant: RestaurantTenant, verifiedRole?: string) => void;
  onUnauthorized: () => void;
  onCreateNew: () => void;
  onLogout: () => void;
}

export function WorkspaceGatePage({
  user,
  restaurants,
  isDemoMode,
  onVerifiedSelect,
  onUnauthorized,
  onCreateNew,
  onLogout,
}: WorkspaceGatePageProps) {
  const [memberships, setMemberships] = useState<BackendMembership[]>([]);
  const [loading, setLoading] = useState(!isDemoMode);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isDemoMode) {
      setLoading(false);
      return;
    }
    setLoading(true);
    tenantosService
      .getMyMemberships()
      .then(setMemberships)
      .catch((err: unknown) => {
        const status = (err as { status?: number })?.status;
        if (status === 404) {
          setMemberships([]);
          return;
        }
        setError(err instanceof Error ? err.message : "Failed to load tenant memberships");
      })
      .finally(() => setLoading(false));
  }, [isDemoMode]);

  async function handleSelect(tenant: RestaurantTenant) {
    setError("");
    if (tenant.status !== "Active") {
      onUnauthorized();
      return;
    }

    if (isDemoMode) {
      onVerifiedSelect(tenant, user.platformRole);
      return;
    }

    setVerifyingId(tenant.id);
    try {
      const res = await tenantosService.verifyTenantMembership(tenant.id);
      if (!res.active) {
        onUnauthorized();
        return;
      }
      onVerifiedSelect(tenant, res.membershipType);
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      // If /memberships/verify endpoint is not yet mounted (404), allow entering with notice
      if (status === 404) {
        onVerifiedSelect(tenant, user.platformRole);
        return;
      }
      onUnauthorized();
    } finally {
      setVerifyingId(null);
    }
  }

  return (
    <div className="auth-stage">
      <header className="auth-topbar">
        <div className="auth-brand">
          <div className="auth-brand-mark" />
          <span>TenantOS.</span>
        </div>
        <button type="button" className="btn-light-pill" onClick={onLogout}>
          Sign Out
        </button>
      </header>

      <div className="auth-center-stage">
        <div className="card" style={{ width: "100%", maxWidth: "740px", padding: "30px" }}>
          <div className="card-header" style={{ marginBottom: "14px" }}>
            <div>
              <h1 style={{ margin: "0 0 4px", fontSize: "22px" }}>
                Select Authorized Restaurant
              </h1>
              <p className="card-sub" style={{ margin: 0 }}>
                Signed in as <strong>{user.email}</strong>{" "}
                {isDemoMode
                  ? "(Demo Mode — mock restaurant list)"
                  : "· Membership verified via /api/v1/memberships/verify/:tenantId"}
              </p>
            </div>
            <button type="button" className="btn-dark-pill" onClick={onCreateNew}>
              + New Restaurant
            </button>
          </div>

          {error ? <div className="auth-error">{error}</div> : null}

          {loading ? (
            <p className="card-sub">Verifying active restaurant memberships...</p>
          ) : (
            <div className="kpi-grid-2x2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" }}>
              {restaurants.map((tenant) => {
                const membership = memberships.find((m) => m.tenantId === tenant.id);
                const isVerifying = verifyingId === tenant.id;
                return (
                  <div
                    key={tenant.id}
                    className="mini-wallet-card"
                    style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong>{tenant.name}</strong>
                      <ShieldIcon size={15} />
                    </div>
                    <div className="card-sub">{tenant.subdomain}.tenantos.com</div>
                    <div className="card-sub">
                      {membership ? `Membership: ${membership.membershipType}` : `Plan: ${tenant.plan}`}
                    </div>
                    <div className={tenant.status === "Active" ? "status-text-active" : "status-text-inactive"}>
                      {tenant.status}
                    </div>
                    <button
                      type="button"
                      className="btn-dark-pill"
                      style={{ width: "100%", padding: "8px 12px", fontSize: "12.5px" }}
                      disabled={isVerifying}
                      onClick={() => void handleSelect(tenant)}
                    >
                      {isVerifying ? "Verifying..." : "Verify & Enter"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div />
    </div>
  );
}
