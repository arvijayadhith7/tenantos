import { useMemo, useState } from "react";
import { EmptyState } from "../../components/ui/EmptyState";
import { Pagination } from "../../components/ui/Pagination";
import type { ActivityLog, Workspace } from "../../types";

interface ActivityPageProps {
  activeWorkspace: Workspace;
  activities: ActivityLog[];
}

const PAGE_SIZE = 5;

export function ActivityPage({ activeWorkspace, activities }: ActivityPageProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return activities
      .filter((a) => a.workspaceId === activeWorkspace.id)
      .filter((a) => {
        const matchCat = category === "All" || a.category === category;
        const matchDate = !fromDate || a.date >= fromDate;
        const q = search.trim().toLowerCase();
        const matchSearch =
          !q ||
          a.action.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.actorName.toLowerCase().includes(q);
        return matchCat && matchDate && matchSearch;
      });
  }, [activities, activeWorkspace.id, category, fromDate, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Activity &amp; Audit Logs</h1>
          <p className="greeting-sub">
            User and workspace audit history for <strong>{activeWorkspace.name}</strong>
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header" style={{ flexWrap: "wrap" }}>
          <h2 className="card-title">Audit Events ({filtered.length})</h2>
          <div className="table-controls" style={{ flexWrap: "wrap" }}>
            <input
              className="search-input"
              placeholder="Search action or user..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <select
              className="filter-select"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">Scope: All</option>
              <option value="Workspace">Workspace</option>
              <option value="User">User</option>
              <option value="Project">Project</option>
              <option value="Security">Security</option>
            </select>
            <input
              type="date"
              className="filter-select"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              aria-label="Filter from date"
            />
          </div>
        </div>

        {paged.length === 0 ? (
          <EmptyState
            title="No audit events found"
            description="Try clearing your search or date filter."
          />
        ) : (
          <>
            <div className="table-scroll">
              <table className="activity-table">
              <thead>
                <tr>
                  <th>Event ID</th>
                  <th>Scope</th>
                  <th>Action</th>
                  <th>Description</th>
                  <th>Actor</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 500 }}>{item.id}</td>
                    <td>{item.category}</td>
                    <td style={{ fontWeight: 600 }}>{item.action}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{item.description}</td>
                    <td>{item.actorName}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{item.date}</td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
