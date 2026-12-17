import { useState, type FormEvent } from "react";
import type { RestaurantTenant } from "../../types";
import { restaurantSchema } from "../../validations/schemas";

interface OnboardingPageProps {
  restaurants: RestaurantTenant[];
  onCreateRestaurant: (tenant: RestaurantTenant) => void;
  onSelectRestaurant: (tenantId: string) => void;
  onNotify: (tone: "success" | "error" | "info", title: string, desc?: string) => void;
}

export function OnboardingPage({
  restaurants,
  onCreateRestaurant,
  onSelectRestaurant,
  onNotify,
}: OnboardingPageProps) {
  const [name, setName] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [accentColor, setAccentColor] = useState("#f15a29");
  const [taxRatePct, setTaxRatePct] = useState(5);
  const [inviteToken, setInviteToken] = useState("");
  const [error, setError] = useState("");
  const [createdTenant, setCreatedTenant] = useState<RestaurantTenant | null>(null);

  function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = restaurantSchema.safeParse({
      name,
      subdomain,
      address,
      phone,
      email,
      primaryColor: "#18181b",
      accentColor,
      taxRatePct,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check restaurant details");
      return;
    }

    const newTenant: RestaurantTenant = {
      id: `ten_${Date.now()}`,
      name: parsed.data.name,
      subdomain: parsed.data.subdomain,
      plan: "Growth",
      status: "Active",
      address: parsed.data.address,
      phone: parsed.data.phone,
      email: parsed.data.email,
      logoUrl: logoUrl || undefined,
      primaryColor: parsed.data.primaryColor,
      accentColor: parsed.data.accentColor,
      taxRatePct: parsed.data.taxRatePct,
      currencySymbol: "₹",
      memberCount: 1,
    };

    onCreateRestaurant(newTenant);
    setCreatedTenant(newTenant);
    onNotify("success", "Restaurant provisioned", `${newTenant.name} is ready.`);
  }

  function handleJoinInvite(e: FormEvent) {
    e.preventDefault();
    if (inviteToken.trim().length < 5) {
      setError("Enter a valid invitation token (e.g., INV-SAI-4821).");
      return;
    }
    onNotify("success", "Joined restaurant", `Invitation ${inviteToken} accepted.`);
    onSelectRestaurant(restaurants[0]?.id ?? "ten_hotelsai");
  }

  if (createdTenant) {
    return (
      <div className="card" style={{ maxWidth: "560px", margin: "0 auto", textAlign: "center", padding: "36px" }}>
        <div
          className="brand-icon"
          style={{ margin: "0 auto 14px", width: "48px", height: "48px", background: createdTenant.accentColor }}
        >
          ✓
        </div>
        <h2 style={{ margin: "0 0 8px" }}>Restaurant Setup Complete</h2>
        <p className="card-sub" style={{ marginBottom: "20px" }}>
          <strong>{createdTenant.name}</strong> ({createdTenant.subdomain}.tenantos.com) is
          provisioned with an isolated database and white-label theme.
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
          <button
            type="button"
            className="btn-dark-pill"
            onClick={() => onSelectRestaurant(createdTenant.id)}
          >
            Enter Restaurant Dashboard
          </button>
          <button
            type="button"
            className="btn-light-pill"
            onClick={() => setCreatedTenant(null)}
          >
            Create Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Restaurant Onboarding</h1>
          <p className="greeting-sub">
            Provision a new restaurant tenant, configure branding, or join via invite.
          </p>
        </div>
      </div>

      {error ? <div className="auth-error">{error}</div> : null}

      <div className="grid-2" style={{ marginBottom: "18px" }}>
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: "14px" }}>
            Create Restaurant
          </h2>
          <form onSubmit={handleCreate}>
            <div className="grid-2">
              <div className="field">
                <label>Restaurant Name</label>
                <input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!subdomain) {
                      setSubdomain(
                        e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
                      );
                    }
                  }}
                  placeholder="Spice Garden"
                />
              </div>
              <div className="field">
                <label>Subdomain</label>
                <input
                  value={subdomain}
                  onChange={(e) => setSubdomain(e.target.value)}
                  placeholder="spicegarden"
                />
              </div>
            </div>
            <div className="field">
              <label>Address</label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="102 Koregaon Park, Pune"
              />
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Contact Phone</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98220 00000" />
              </div>
              <div className="field">
                <label>Restaurant Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ops@spicegarden.in" />
              </div>
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Brand Color (Hex)</label>
                <input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} />
              </div>
              <div className="field">
                <label>GST / Tax (%)</label>
                <input type="number" min={0} max={30} value={taxRatePct} onChange={(e) => setTaxRatePct(Number(e.target.value))} />
              </div>
            </div>
            <div className="field">
              <label>Logo URL (optional)</label>
              <input value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="https://..." />
            </div>
            <button type="submit" className="btn-dark-pill" style={{ width: "100%" }}>
              Provision Restaurant
            </button>
          </form>
        </div>

        <div className="left-stack">
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: "10px" }}>
              Join via Invitation
            </h2>
            <form onSubmit={handleJoinInvite}>
              <div className="field">
                <label>Invitation Token</label>
                <input
                  value={inviteToken}
                  onChange={(e) => setInviteToken(e.target.value)}
                  placeholder="INV-SAI-4821"
                />
              </div>
              <button type="submit" className="btn-light-pill" style={{ width: "100%" }}>
                Join Restaurant
              </button>
            </form>
          </div>

          <div className="card">
            <h2 className="card-title" style={{ marginBottom: "12px" }}>
              Available Restaurants
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {restaurants.map((r) => (
                <div
                  key={r.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 12px",
                    borderRadius: "12px",
                    background: "var(--bg-subtle)",
                  }}
                >
                  <div>
                    <strong>{r.name}</strong>
                    <div className="card-sub">
                      {r.subdomain}.tenantos.com · {r.plan}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-dark-pill"
                    style={{ padding: "7px 14px", fontSize: "12px" }}
                    disabled={r.status !== "Active"}
                    onClick={() => onSelectRestaurant(r.id)}
                  >
                    {r.status === "Active" ? "Open" : "Inactive"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
