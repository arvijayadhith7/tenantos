import { useMemo, useState } from "react";
import {
  CheckCircleIcon,
  LockIcon,
  ShieldIcon,
  SwitchIcon,
  ZapIcon,
} from "../../components/Icons";
import type { ActivityLog, AppRoute, ProjectItem, UserProfile, Workspace } from "../../types";

interface OverviewDashboardProps {
  user: UserProfile;
  workspaces: Workspace[];
  activeWorkspace: Workspace;
  projects: ProjectItem[];
  activities: ActivityLog[];
  onSwitchWorkspace: (workspaceId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

const MONTHLY_TRAFFIC = [
  { month: "Jan", authPct: 48, apiPct: 30 },
  { month: "Feb", authPct: 35, apiPct: 52 },
  { month: "Mar", authPct: 28, apiPct: 44 },
  { month: "Apr", authPct: 40, apiPct: 40 },
  { month: "May", authPct: 34, apiPct: 54 },
  { month: "Jun", authPct: 55, apiPct: 40 },
  { month: "Jul", authPct: 42, apiPct: 36 },
  { month: "Aug", authPct: 30, apiPct: 34 },
];

export function OverviewDashboard({
  user,
  workspaces,
  activeWorkspace,
  projects,
  activities,
  onSwitchWorkspace,
  onNavigate,
}: OverviewDashboardProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedRows, setSelectedRows] = useState<Record<string, boolean>>({});

  const workspaceProjects = useMemo(
    () => projects.filter((p) => p.workspaceId === activeWorkspace.id),
    [projects, activeWorkspace.id]
  );

  const filteredActivities = useMemo(() => {
    return activities
      .filter((a) => a.workspaceId === activeWorkspace.id)
      .filter((item) => {
        const matchesStatus = statusFilter === "All" || item.status === statusFilter;
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          item.id.toLowerCase().includes(q) ||
          item.action.toLowerCase().includes(q) ||
          item.actorName.toLowerCase().includes(q);
        return matchesStatus && matchesSearch;
      });
  }, [activities, activeWorkspace.id, searchQuery, statusFilter]);

  const storagePct = Math.min(
    100,
    Math.round((activeWorkspace.storageUsedGb / activeWorkspace.storageLimitGb) * 100)
  );

  return (
    <>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Good morning, {user.displayName.split(" ")[0]}</h1>
          <p className="greeting-sub">
            Stay on top of your tasks, monitor workspace progress, and track tenant status.
          </p>
        </div>
        <span className="trend-pill-up">
          ● {activeWorkspace.slug}.tenantos.com · {activeWorkspace.plan}
        </span>
      </div>

      {/* Row 1: 3-Column Finexy Bento */}
      <section className="bento-top">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Active Workspace</h2>
            <select
              className="tenant-select-pill"
              value={activeWorkspace.id}
              onChange={(e) => onSwitchWorkspace(e.target.value)}
              aria-label="Select Workspace"
            >
              {workspaces.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div className="big-metric">{workspaceProjects.length} Projects</div>
          <div className="trend-line">
            <span className="trend-pill-up">↑ 12%</span>
            <span>
              {activeWorkspace.memberCount} members · {activeWorkspace.industry}
            </span>
          </div>

          <div className="action-row">
            <button
              type="button"
              className="btn-dark-pill"
              style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
              onClick={() => {
                const idx = workspaces.findIndex((w) => w.id === activeWorkspace.id);
                const next = workspaces[(idx + 1) % workspaces.length];
                if (next) onSwitchWorkspace(next.id);
              }}
            >
              <SwitchIcon />
              <span>Switch Tenant</span>
            </button>
            <button
              type="button"
              className="btn-light-pill"
              onClick={() => onNavigate("team")}
            >
              + Invite Member
            </button>
          </div>

          <div className="mini-section-label">
            Workspaces <span>| Total {workspaces.length} organizations</span>
          </div>

          <div className="mini-wallets-grid">
            {workspaces.slice(0, 3).map((w) => (
              <div
                key={w.id}
                className={`mini-wallet-card ${w.id === activeWorkspace.id ? "selected" : ""}`}
                onClick={() => onSwitchWorkspace(w.id)}
              >
                <div className="mini-wallet-top">
                  <span>{w.name.split(" ")[0]}</span>
                  <span>⋮</span>
                </div>
                <div className="mini-wallet-val">{w.memberCount} users</div>
                <div className="mini-wallet-sub">{w.plan}</div>
                <div className={w.status === "Active" ? "status-text-active" : "status-text-inactive"}>
                  {w.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center 2x2 KPI Grid */}
        <div className="card">
          <div className="kpi-grid-2x2">
            <div className="kpi-card hero-coral">
              <div className="kpi-top">
                <span>Total Projects</span>
                <span className="kpi-icon-badge">
                  <LockIcon />
                </span>
              </div>
              <div className="kpi-value">{workspaceProjects.length}</div>
              <div className="kpi-footer">
                <span className="kpi-pill">Active</span>
                <span>In {activeWorkspace.name}</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span>Team Members</span>
                <span className="kpi-icon-badge">
                  <ShieldIcon size={15} />
                </span>
              </div>
              <div className="kpi-value">{activeWorkspace.memberCount}</div>
              <div className="kpi-footer">
                <span className="trend-pill-up">↑ 5%</span>
                <span>This month</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span>API Requests</span>
                <span className="kpi-icon-badge">
                  <ZapIcon />
                </span>
              </div>
              <div className="kpi-value">18.4k</div>
              <div className="kpi-footer">
                <span className="trend-pill-up">↑ 8%</span>
                <span>This month</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span>Tenant Isolation</span>
                <span className="kpi-icon-badge">
                  <CheckCircleIcon />
                </span>
              </div>
              <div className="kpi-value">100%</div>
              <div className="kpi-footer">
                <span className="trend-pill-up">Verified</span>
                <span>Strict Scope</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Stacked Bar Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Workspace Activity</h2>
              <div className="card-sub">View project &amp; auth volume across months</div>
            </div>
          </div>

          <div className="chart-inner">
            <div className="chart-header">
              <span>Auth &amp; Project Events</span>
              <div className="chart-legend">
                <span>
                  <i className="legend-dot" style={{ background: "#f15a29" }} />
                  Projects
                </span>
                <span>
                  <i className="legend-dot" style={{ background: "#18181b" }} />
                  Auth
                </span>
              </div>
            </div>

            <div className="bars-row">
              {MONTHLY_TRAFFIC.map((m) => (
                <div key={m.month} className="bar-col">
                  <div className="bar-stack" style={{ height: "130px" }}>
                    <div className="bar-top-coral" style={{ height: `${m.apiPct}%` }} />
                    <div className="bar-bottom-dark" style={{ height: `${m.authPct}%` }} />
                  </div>
                  <span className="bar-label">{m.month}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Row 2: 2-Column Asymmetric Bento */}
      <section className="bento-bottom">
        <div className="left-stack">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Monthly Storage Limit</h2>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${storagePct}%` }} />
            </div>
            <div className="progress-meta">
              <span>
                <strong>{activeWorkspace.storageUsedGb} GB</strong> used out of
              </span>
              <strong>{activeWorkspace.storageLimitGb} GB</strong>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Projects</h2>
              <button
                type="button"
                className="btn-light-pill"
                style={{ padding: "6px 12px", fontSize: "12px" }}
                onClick={() => onNavigate("projects")}
              >
                + Manage
              </button>
            </div>

            <div className="db-cards-row">
              {workspaceProjects.slice(0, 2).map((prj, idx) => (
                <div
                  key={prj.id}
                  className={`db-card ${idx === 0 ? "dark" : "coral"}`}
                  style={{ cursor: "pointer" }}
                  onClick={() => onNavigate("projects")}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="db-chip">{prj.status}</span>
                    <span style={{ fontSize: "11.5px", opacity: 0.85 }}>{prj.key}</span>
                  </div>
                  <div>
                    <div className="db-name">{prj.name}</div>
                    <div className="db-sub">{prj.progressPct}% complete</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Activities</h2>
            <div className="table-controls">
              <input
                className="search-input"
                placeholder="Search activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter status"
              >
                <option value="All">Filter: All</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
              </select>
            </div>
          </div>

          <div className="table-scroll">
            <table className="activity-table">
            <thead>
              <tr>
                <th style={{ width: "32px" }} />
                <th>Event ID</th>
                <th>Activity</th>
                <th>Actor</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredActivities.map((item) => {
                const dotClass =
                  item.status === "Completed"
                    ? "completed"
                    : item.status === "Pending"
                      ? "pending"
                      : "progress";
                return (
                  <tr key={item.id}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select event ${item.id}`}
                        checked={Boolean(selectedRows[item.id])}
                        onChange={(e) =>
                          setSelectedRows((prev) => ({
                            ...prev,
                            [item.id]: e.target.checked,
                          }))
                        }
                      />
                    </td>
                    <td style={{ fontWeight: 500 }}>{item.id}</td>
                    <td style={{ fontWeight: 600 }}>{item.action}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{item.actorName}</td>
                    <td>
                      <span className={`status-dot ${dotClass}`} />
                      {item.status}
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>{item.date}</td>
                  </tr>
                );
              })}
            </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
