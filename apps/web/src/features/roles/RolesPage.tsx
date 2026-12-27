import { ROLE_PERMISSION_MATRIX } from "../../services/mockData";
import type { RoleName } from "../../types";

interface RolesPageProps {
  currentUserRole: RoleName;
  onChangeSimulatedRole: (role: RoleName) => void;
}

const ROLES: { name: RoleName; summary: string }[] = [
  {
    name: "Owner",
    summary: "Full restaurant administration: staff, menu, billing, reports, and branding settings.",
  },
  {
    name: "Manager",
    summary: "Manage permitted menu items, orders, billing operations, and sales reports.",
  },
  {
    name: "Waiter",
    summary: "View available menu, create orders, and access authorized Quick Billing POS actions.",
  },
];

export function RolesPage({ currentUserRole, onChangeSimulatedRole }: RolesPageProps) {
  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Roles &amp; Permissions (RBAC)</h1>
          <p className="greeting-sub">
            Switch roles to test Owner, Manager, and Waiter UI experiences (backend enforces actual
            authorization).
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span className="card-sub">Preview UI as:</span>
          <select
            className="filter-select"
            value={currentUserRole}
            onChange={(e) => onChangeSimulatedRole(e.target.value as RoleName)}
          >
            <option value="Owner">Owner</option>
            <option value="Manager">Manager</option>
            <option value="Waiter">Waiter</option>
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
