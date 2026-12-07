import { ROLE_PERMISSION_MATRIX } from "../../services/mockData";
import type { RoleName } from "../../types";

interface RolesPageProps {
  currentUserRole: RoleName;
  onChangeSimulatedRole: (role: RoleName) => void;
}

const ROLES: { name: RoleName; summary: string }[] = [
  {
    name: "Owner",
    summary: "Full organization control including workspace deletion, billing, and role governance.",
  },
  {
    name: "Admin",
    summary: "Manage team members, invitations, projects, and workspace settings.",
  },
  {
    name: "Member",
    summary: "Create and update assigned projects and inspect personal activity history.",
  },
];

export function RolesPage({ currentUserRole, onChangeSimulatedRole }: RolesPageProps) {
  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Roles &amp; Permissions</h1>
          <p className="greeting-sub">
            Role-based UI visibility (backend authorization remains mandatory on every API call).
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span className="card-sub">Preview UI as role:</span>
          <select
            className="filter-select"
            value={currentUserRole}
            onChange={(e) => onChangeSimulatedRole(e.target.value as RoleName)}
          >
            <option value="Owner">Owner</option>
            <option value="Admin">Admin</option>
            <option value="Member">Member</option>
          </select>
        </div>
      </div>

      <div
        className="kpi-grid-2x2"
        style={{ gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))" }}
      >
        {ROLES.map((r) => {
          const isActive = r.name === currentUserRole;
          const perms = ROLE_PERMISSION_MATRIX[r.name];
          return (
            <div
              key={r.name}
              className="card"
              style={{ borderColor: isActive ? "var(--accent-coral)" : undefined }}
            >
              <div className="card-header">
                <h3 className="card-title">{r.name}</h3>
                {isActive ? <span className="trend-pill-up">Current Role</span> : null}
              </div>
              <p className="card-sub" style={{ marginBottom: "14px" }}>
                {r.summary}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {perms.map((p) => (
                  <span key={p} className="perm-chip">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
