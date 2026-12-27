import { useMemo, useState } from "react";
import { EmptyState } from "../../components/ui/EmptyState";
import { Pagination } from "../../components/ui/Pagination";
import type { ActivityLog, RestaurantTenant } from "../../types";

interface ActivityPageProps {
  activeRestaurant: RestaurantTenant;
  activities: ActivityLog[];
}

const PAGE_SIZE = 6;

export function ActivityPage({ activeRestaurant, activities }: ActivityPageProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return activities
      .filter((a) => a.tenantId === activeRestaurant.id)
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
  }, [activities, activeRestaurant.id, category, fromDate, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Audit Logs</h1>
          <p className="greeting-sub">
            Menu, billing, order, permission, and login history for{" "}
            <strong>{activeRestaurant.name}</strong>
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
              <option value="All">Category: All</option>
              <option value="Menu">Menu</option>
              <option value="Billing">Billing</option>
              <option value="Order">Order</option>
              <option value="Permission">Permission</option>
              <option value="Auth">Auth</option>
              <option value="Settings">Settings</option>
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
                    <th>Category</th>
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
