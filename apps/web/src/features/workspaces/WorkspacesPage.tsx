import { useState, type FormEvent } from "react";
import { Modal } from "../../components/ui/Modal";
import type { RoleName, Workspace } from "../../types";
import { workspaceSchema } from "../../validations/schemas";

interface WorkspacesPageProps {
  workspaces: Workspace[];
  activeWorkspace: Workspace;
  currentUserRole: RoleName;
  onSwitchWorkspace: (workspaceId: string) => void;
  onCreateWorkspace: (ws: Workspace) => void;
  onUpdateWorkspace: (ws: Workspace) => void;
  onNotify: (tone: "success" | "error" | "info", title: string, desc?: string) => void;
}

export function WorkspacesPage({
  workspaces,
  activeWorkspace,
  currentUserRole,
  onSwitchWorkspace,
  onCreateWorkspace,
  onUpdateWorkspace,
  onNotify,
}: WorkspacesPageProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Workspace | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [plan, setPlan] = useState<Workspace["plan"]>("Growth");
  const [industry, setIndustry] = useState("SaaS");
  const [error, setError] = useState("");

  const canManage = currentUserRole === "Owner" || currentUserRole === "Admin";

  function openCreate() {
    setName("");
    setSlug("");
    setPlan("Growth");
    setIndustry("SaaS");
    setError("");
    setCreateOpen(true);
  }

  function openEdit(ws: Workspace) {
    setEditTarget(ws);
    setName(ws.name);
    setSlug(ws.slug);
    setPlan(ws.plan);
    setIndustry(ws.industry);
    setError("");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = workspaceSchema.safeParse({ name, slug, plan, industry });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid workspace fields");
      return;
    }

    if (editTarget) {
      onUpdateWorkspace({ ...editTarget, ...parsed.data });
      setEditTarget(null);
      onNotify("success", "Workspace updated", `${parsed.data.name} saved.`);
    } else {
      const created: Workspace = {
        id: `ws_${Date.now()}`,
        ...parsed.data,
        status: "Active",
        memberCount: 1,
        projectCount: 0,
        storageUsedGb: 0.1,
        storageLimitGb: parsed.data.plan === "Enterprise" ? 10 : 5,
        primaryColor: "#18181b",
        accentColor: "#f15a29",
      };
      onCreateWorkspace(created);
      setCreateOpen(false);
      onNotify("success", "Workspace created", `${created.name} is now active.`);
    }
  }

  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Workspace Management</h1>
          <p className="greeting-sub">
            Switch organizations, inspect workspace plans, and manage branding.
          </p>
        </div>
        {canManage ? (
          <button type="button" className="btn-dark-pill" onClick={openCreate}>
            + Create Workspace
          </button>
        ) : null}
      </div>

      <div className="kpi-grid-2x2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
        {workspaces.map((ws) => {
          const isCurrent = ws.id === activeWorkspace.id;
          return (
            <div key={ws.id} className="card" style={{ borderColor: isCurrent ? "var(--accent-coral)" : undefined }}>
              <div className="card-header">
                <div>
                  <h3 className="card-title">{ws.name}</h3>
                  <div className="card-sub">{ws.slug}.tenantos.com</div>
                </div>
                <span className={ws.status === "Active" ? "status-text-active" : "status-text-inactive"}>
                  {ws.status}
                </span>
              </div>

              <div style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "14px" }}>
                Plan: <strong>{ws.plan}</strong> · Industry: <strong>{ws.industry}</strong> ·{" "}
                {ws.memberCount} members
              </div>

              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  className={isCurrent ? "btn-light-pill" : "btn-dark-pill"}
                  style={{ flex: 1, padding: "8px 12px", fontSize: "12.5px" }}
                  disabled={isCurrent || ws.status !== "Active"}
                  onClick={() => onSwitchWorkspace(ws.id)}
                >
                  {isCurrent ? "Current Workspace" : "Switch Workspace"}
                </button>
                {canManage ? (
                  <button
                    type="button"
                    className="btn-light-pill"
                    style={{ padding: "8px 12px", fontSize: "12.5px" }}
                    onClick={() => openEdit(ws)}
                  >
                    Edit
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={createOpen || Boolean(editTarget)}
        title={editTarget ? "Edit Workspace" : "Create Workspace"}
        onClose={() => {
          setCreateOpen(false);
          setEditTarget(null);
        }}
      >
        {error ? <div className="auth-error">{error}</div> : null}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Workspace Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Acme Corp" />
          </div>
          <div className="field">
            <label>Subdomain Slug</label>
            <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="acme-corp" />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Plan</label>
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
          <button type="submit" className="auth-submit">
            {editTarget ? "Save Changes" : "Create Workspace"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
