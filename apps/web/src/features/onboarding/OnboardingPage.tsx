import { useState, type FormEvent } from "react";
import type { Workspace } from "../../types";
import { workspaceSchema } from "../../validations/schemas";

interface OnboardingPageProps {
  workspaces: Workspace[];
  onCreateWorkspace: (ws: Workspace) => void;
  onSelectWorkspace: (workspaceId: string) => void;
  onNotify: (tone: "success" | "error" | "info", title: string, desc?: string) => void;
}

export function OnboardingPage({
  workspaces,
  onCreateWorkspace,
  onSelectWorkspace,
  onNotify,
}: OnboardingPageProps) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [plan, setPlan] = useState<Workspace["plan"]>("Growth");
  const [industry, setIndustry] = useState("SaaS");
  const [inviteToken, setInviteToken] = useState("");
  const [error, setError] = useState("");
  const [createdWorkspace, setCreatedWorkspace] = useState<Workspace | null>(null);

  function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = workspaceSchema.safeParse({ name, slug, plan, industry });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check organization details");
      return;
    }

    const newWs: Workspace = {
      id: `ws_${Date.now()}`,
      name: parsed.data.name,
      slug: parsed.data.slug,
      plan: parsed.data.plan,
      status: "Active",
      memberCount: 1,
      projectCount: 0,
      storageUsedGb: 0.1,
      storageLimitGb: parsed.data.plan === "Enterprise" ? 10 : 5,
      primaryColor: "#18181b",
      accentColor: "#f15a29",
      industry: parsed.data.industry,
    };

    onCreateWorkspace(newWs);
    setCreatedWorkspace(newWs);
    onNotify("success", "Organization created", `${newWs.name} is ready.`);
  }

  function handleJoinInvite(e: FormEvent) {
    e.preventDefault();
    if (inviteToken.trim().length < 5) {
      setError("Enter a valid invitation token (e.g., INV-ACME-9042).");
      return;
    }
    onNotify("success", "Joined organization", `Invitation ${inviteToken} accepted.`);
    onSelectWorkspace(workspaces[0]?.id ?? "ws_acme");
  }

  if (createdWorkspace) {
    return (
      <div className="card" style={{ maxWidth: "560px", margin: "0 auto", textAlign: "center", padding: "36px" }}>
        <div className="brand-icon" style={{ margin: "0 auto 14px", width: "48px", height: "48px" }}>
          ✓
        </div>
        <h2 style={{ margin: "0 0 8px" }}>Workspace Created Successfully</h2>
        <p className="card-sub" style={{ marginBottom: "20px" }}>
          <strong>{createdWorkspace.name}</strong> ({createdWorkspace.slug}.tenantos.com) is
          provisioned and active under the {createdWorkspace.plan} plan.
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
          <button
            type="button"
            className="btn-dark-pill"
            onClick={() => onSelectWorkspace(createdWorkspace.id)}
          >
            Enter Workspace Dashboard
          </button>
          <button
            type="button"
            className="btn-light-pill"
            onClick={() => setCreatedWorkspace(null)}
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
          <h1 className="greeting-title">Tenant Onboarding</h1>
          <p className="greeting-sub">
            Create a new organization, join via invitation, or select an existing workspace.
          </p>
        </div>
      </div>

      {error ? <div className="auth-error">{error}</div> : null}

      <div className="grid-2" style={{ marginBottom: "18px" }}>
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: "14px" }}>
            Create Organization
          </h2>
          <form onSubmit={handleCreate}>
            <div className="field">
              <label>Organization Name</label>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slug) {
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
                  }
                }}
                placeholder="Nimbus Cloud Inc"
              />
            </div>
            <div className="field">
              <label>Workspace Slug</label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="nimbus-cloud"
              />
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Plan Tier</label>
                <select value={plan} onChange={(e) => setPlan(e.target.value as Workspace["plan"])}>
                  <option value="Starter">Starter</option>
                  <option value="Growth">Growth</option>
                  <option value="Enterprise">Enterprise</option>
                </select>
              </div>
              <div className="field">
                <label>Industry</label>
                <input value={industry} onChange={(e) => setIndustry(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn-dark-pill" style={{ width: "100%" }}>
              Provision Organization
            </button>
          </form>
        </div>

        <div className="left-stack">
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: "10px" }}>
              Join via Invitation
            </h2>
            <p className="card-sub" style={{ marginBottom: "14px" }}>
              Paste the invite token shared by your organization administrator.
            </p>
            <form onSubmit={handleJoinInvite}>
              <div className="field">
                <label>Invitation Token</label>
                <input
                  value={inviteToken}
                  onChange={(e) => setInviteToken(e.target.value)}
                  placeholder="INV-ACME-9042"
                />
              </div>
              <button type="submit" className="btn-light-pill" style={{ width: "100%" }}>
                Join Workspace
              </button>
            </form>
          </div>

          <div className="card">
            <h2 className="card-title" style={{ marginBottom: "12px" }}>
              Your Available Workspaces
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {workspaces.map((w) => (
                <div
                  key={w.id}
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
                    <strong>{w.name}</strong>
                    <div className="card-sub">
                      {w.slug}.tenantos.com · {w.plan}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-dark-pill"
                    style={{ padding: "7px 14px", fontSize: "12px" }}
                    disabled={w.status !== "Active"}
                    onClick={() => onSelectWorkspace(w.id)}
                  >
                    {w.status === "Active" ? "Open" : "Inactive"}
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
