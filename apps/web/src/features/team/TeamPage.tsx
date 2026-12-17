import { useMemo, useState, type FormEvent } from "react";
import { EmptyState } from "../../components/ui/EmptyState";
import { Modal } from "../../components/ui/Modal";
import { ALL_PERMISSIONS, ROLE_PERMISSION_MATRIX } from "../../services/mockData";
import type {
  PendingInvitation,
  PermissionKey,
  RestaurantTenant,
  RoleName,
  TeamMember,
} from "../../types";
import { inviteMemberSchema } from "../../validations/schemas";

interface TeamPageProps {
  activeRestaurant: RestaurantTenant;
  members: TeamMember[];
  invitations: PendingInvitation[];
  currentUserRole: RoleName;
  invitedBy: string;
  onInviteMember: (invite: PendingInvitation) => void;
  onRevokeInvite: (inviteId: string) => void;
  onUpdateMember: (member: TeamMember) => void;
  onRemoveMember: (memberId: string) => void;
  onNotify: (tone: "success" | "error" | "info", title: string, desc?: string) => void;
}

export function TeamPage({
  activeRestaurant,
  members,
  invitations,
  currentUserRole,
  invitedBy,
  onInviteMember,
  onRevokeInvite,
  onUpdateMember,
  onRemoveMember,
  onNotify,
}: TeamPageProps) {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<RoleName>("Waiter");
  const [error, setError] = useState("");

  const [detailMember, setDetailMember] = useState<TeamMember | null>(null);
  const [permTarget, setPermTarget] = useState<TeamMember | null>(null);
  const [removeTarget, setRemoveTarget] = useState<TeamMember | null>(null);

  const canManageUsers = ROLE_PERMISSION_MATRIX[currentUserRole].includes("users:manage");

  const scopedMembers = useMemo(
    () => members.filter((m) => m.tenantId === activeRestaurant.id),
    [members, activeRestaurant.id]
  );

  const scopedInvites = useMemo(
    () => invitations.filter((i) => i.tenantId === activeRestaurant.id),
    [invitations, activeRestaurant.id]
  );

  function handleInvite(e: FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = inviteMemberSchema.safeParse({ email: inviteEmail, role: inviteRole });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid invite details");
      return;
    }

    onInviteMember({
      id: `inv_${Date.now()}`,
      tenantId: activeRestaurant.id,
      email: parsed.data.email,
      role: parsed.data.role,
      invitedBy,
      sentAt: new Date().toISOString().slice(0, 10),
      token: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setInviteOpen(false);
    setInviteEmail("");
    onNotify("success", "Invitation sent", `Invited ${parsed.data.email} as ${parsed.data.role}.`);
  }

  function togglePermission(perm: PermissionKey) {
    if (!permTarget) return;
    const exists = permTarget.permissions.includes(perm);
    const updatedPerms = exists
      ? permTarget.permissions.filter((p) => p !== perm)
      : [...permTarget.permissions, perm];
    const next = { ...permTarget, permissions: updatedPerms };
    setPermTarget(next);
    onUpdateMember(next);
  }

  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Team Management</h1>
          <p className="greeting-sub">
            Employees, roles (Owner, Manager, Waiter), and invitations for{" "}
            <strong>{activeRestaurant.name}</strong>
          </p>
        </div>
        {canManageUsers ? (
          <button type="button" className="btn-dark-pill" onClick={() => setInviteOpen(true)}>
            + Invite Employee
          </button>
        ) : null}
      </div>

      <div className="card" style={{ marginBottom: "18px" }}>
        <div className="card-header">
          <h2 className="card-title">Restaurant Staff ({scopedMembers.length})</h2>
        </div>

        {scopedMembers.length === 0 ? (
          <EmptyState
            title="No staff in this restaurant"
            description="Invite employees to collaborate in this restaurant."
          />
        ) : (
          <div className="table-scroll">
            <table className="activity-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {scopedMembers.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div
                        style={{ fontWeight: 600, cursor: "pointer", color: "var(--accent-coral)" }}
                        onClick={() => setDetailMember(m)}
                      >
                        {m.name}
                      </div>
                      <div className="card-sub">{m.email}</div>
                    </td>
                    <td>
                      {canManageUsers ? (
                        <select
                          className="filter-select"
                          value={m.role}
                          onChange={(e) => {
                            const nextRole = e.target.value as RoleName;
                            onUpdateMember({
                              ...m,
                              role: nextRole,
                              permissions: ROLE_PERMISSION_MATRIX[nextRole],
                            });
                            onNotify("success", "Role updated", `${m.name} is now ${nextRole}.`);
                          }}
                        >
                          <option value="Owner">Owner</option>
                          <option value="Manager">Manager</option>
                          <option value="Waiter">Waiter</option>
                        </select>
                      ) : (
                        <strong>{m.role}</strong>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-light-pill"
                        style={{ padding: "4px 10px", fontSize: "11.5px" }}
                        disabled={!canManageUsers}
                        onClick={() =>
                          onUpdateMember({
                            ...m,
                            status: m.status === "Active" ? "Inactive" : "Active",
                          })
                        }
                      >
                        <span className={m.status === "Active" ? "status-text-active" : "status-text-inactive"}>
                          {m.status}
                        </span>
                      </button>
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>{m.joinedAt}</td>
                    <td>
                      <div style={{ display: "flex", gap: "6px" }}>
                        {canManageUsers ? (
                          <>
                            <button
                              type="button"
                              className="btn-light-pill"
                              style={{ padding: "5px 10px", fontSize: "12px" }}
                              onClick={() => setPermTarget(m)}
                            >
                              Permissions
                            </button>
                            <button
                              type="button"
                              className="btn-danger-pill"
                              onClick={() => setRemoveTarget(m)}
                            >
                              Remove
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="btn-light-pill"
                            style={{ padding: "5px 10px", fontSize: "12px" }}
                            onClick={() => setDetailMember(m)}
                          >
                            View
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Pending Invitations ({scopedInvites.length})</h2>
        </div>
        {scopedInvites.length === 0 ? (
          <p className="card-sub" style={{ margin: 0 }}>
            No pending invitations for {activeRestaurant.name}.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="activity-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Invited By</th>
                  <th>Token</th>
                  <th>Sent</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {scopedInvites.map((inv) => (
                  <tr key={inv.id}>
                    <td style={{ fontWeight: 600 }}>{inv.email}</td>
                    <td>{inv.role}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{inv.invitedBy}</td>
                    <td>
                      <code>{inv.token}</code>
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>{inv.sentAt}</td>
                    <td>
                      {canManageUsers ? (
                        <button
                          type="button"
                          className="btn-danger-pill"
                          onClick={() => {
                            onRevokeInvite(inv.id);
                            onNotify("info", "Invitation revoked", inv.email);
                          }}
                        >
                          Revoke
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={inviteOpen} title="Invite Restaurant Employee" onClose={() => setInviteOpen(false)}>
        {error ? <div className="auth-error">{error}</div> : null}
        <form onSubmit={handleInvite}>
          <div className="field">
            <label>Employee Email</label>
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="staff@hotelsai.in"
            />
          </div>
          <div className="field">
            <label>Assign Role</label>
            <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value as RoleName)}>
              <option value="Waiter">Waiter</option>
              <option value="Manager">Manager</option>
              <option value="Owner">Owner</option>
            </select>
          </div>
          <button type="submit" className="auth-submit">
            Send Invitation
          </button>
        </form>
      </Modal>

      <Modal
        open={Boolean(detailMember)}
        title={detailMember?.name ?? "Employee Profile"}
        subtitle={detailMember?.email}
        onClose={() => setDetailMember(null)}
      >
        {detailMember ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "13.5px" }}>
            <div>
              <strong>Role:</strong> {detailMember.role}
            </div>
            <div>
              <strong>Status:</strong> {detailMember.status}
            </div>
            <div>
              <strong>Granted Permissions:</strong>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "8px" }}>
                {detailMember.permissions.map((p) => (
                  <span key={p} className="perm-chip">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(permTarget)}
        title={`Permissions — ${permTarget?.name ?? ""}`}
        subtitle="Backend RBAC enforces actual authorization on every endpoint."
        onClose={() => setPermTarget(null)}
      >
        {permTarget ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {ALL_PERMISSIONS.map((perm) => {
              const active = permTarget.permissions.includes(perm);
              return (
                <button
                  key={perm}
                  type="button"
                  className={active ? "btn-dark-pill" : "btn-light-pill"}
                  style={{ padding: "6px 12px", fontSize: "12px" }}
                  onClick={() => togglePermission(perm)}
                >
                  {active ? "✓ " : "+ "}
                  {perm}
                </button>
              );
            })}
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(removeTarget)}
        title="Remove Employee"
        onClose={() => setRemoveTarget(null)}
      >
        {removeTarget ? (
          <div>
            <p style={{ fontSize: "13.5px", marginTop: 0 }}>
              Remove <strong>{removeTarget.name}</strong> from {activeRestaurant.name}?
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button type="button" className="btn-light-pill" onClick={() => setRemoveTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger-pill"
                style={{ padding: "10px 16px" }}
                onClick={() => {
                  onRemoveMember(removeTarget.id);
                  onNotify("success", "Employee removed", removeTarget.name);
                  setRemoveTarget(null);
                }}
              >
                Confirm Remove
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
