import { useMemo, useState } from "react";
import {
  CheckCircleIcon,
  LockIcon,
  ShieldIcon,
  SwitchIcon,
  ZapIcon,
} from "../../components/Icons";
import type {
  AppRoute,
  BillingTransaction,
  MenuItem,
  RestaurantOrder,
  RestaurantTenant,
  UserProfile,
} from "../../types";

interface OverviewDashboardProps {
  user: UserProfile;
  restaurants: RestaurantTenant[];
  activeRestaurant: RestaurantTenant;
  orders: RestaurantOrder[];
  transactions: BillingTransaction[];
  menuItems: MenuItem[];
  onSwitchRestaurant: (tenantId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

const DAILY_REVENUE = [
  { day: "Mon", dineInPct: 45, takeawayPct: 28 },
  { day: "Tue", dineInPct: 38, takeawayPct: 42 },
  { day: "Wed", dineInPct: 32, takeawayPct: 36 },
  { day: "Thu", dineInPct: 48, takeawayPct: 38 },
  { day: "Fri", dineInPct: 52, takeawayPct: 44 },
  { day: "Sat", dineInPct: 60, takeawayPct: 38 },
  { day: "Sun", dineInPct: 56, takeawayPct: 40 },
  { day: "Today", dineInPct: 46, takeawayPct: 34 },
];

export function OverviewDashboard({
  user,
  restaurants,
  activeRestaurant,
  orders,
  transactions,
  menuItems,
  onSwitchRestaurant,
  onNavigate,
}: OverviewDashboardProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [methodFilter, setMethodFilter] = useState("All");

  const cur = activeRestaurant.currencySymbol;

  const scopedOrders = useMemo(
    () => orders.filter((o) => o.tenantId === activeRestaurant.id),
    [orders, activeRestaurant.id]
  );

  const activeOrdersCount = scopedOrders.filter(
    (o) => o.status === "New" || o.status === "Preparing" || o.status === "Ready"
  ).length;

  const scopedTxns = useMemo(
    () => transactions.filter((t) => t.tenantId === activeRestaurant.id),
    [transactions, activeRestaurant.id]
  );

  const todayRevenue = scopedTxns
    .filter((t) => t.status === "Paid")
    .reduce((sum, t) => sum + t.amount, 0);

  const avgOrderValue =
    scopedOrders.length > 0
      ? scopedOrders.reduce((s, o) => s + o.total, 0) / scopedOrders.length
      : 0;

  const popularDishes = useMemo(
    () =>
      menuItems
        .filter((m) => m.tenantId === activeRestaurant.id)
        .sort((a, b) => b.soldCount - a.soldCount)
        .slice(0, 2),
    [menuItems, activeRestaurant.id]
  );

  const filteredTxns = useMemo(() => {
    return scopedTxns.filter((t) => {
      const matchMethod = methodFilter === "All" || t.paymentMethod === methodFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.orderNumber.toLowerCase().includes(q) ||
        t.cashierName.toLowerCase().includes(q);
      return matchMethod && matchSearch;
    });
  }, [scopedTxns, methodFilter, searchQuery]);

  return (
    <>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Good morning, {user.displayName.split(" ")[0]}</h1>
          <p className="greeting-sub">
            {activeRestaurant.name} ({activeRestaurant.subdomain}.tenantos.com) · Monitor POS
            sales, active orders, and kitchen status.
          </p>
        </div>
        <span className="trend-pill-up">
          ● {user.platformRole} · {activeRestaurant.plan}
        </span>
      </div>

      {/* Row 1: 3-Column Bento */}
      <section className="bento-top">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Today&apos;s Revenue</h2>
            <select
              className="tenant-select-pill"
              value={activeRestaurant.id}
              onChange={(e) => onSwitchRestaurant(e.target.value)}
              aria-label="Select Restaurant"
            >
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="big-metric">
            {cur}
            {todayRevenue.toFixed(2)}
          </div>
          <div className="trend-line">
            <span className="trend-pill-up">↑ 14%</span>
            <span>
              {scopedOrders.length} orders · Avg {cur}
              {avgOrderValue.toFixed(0)}
            </span>
          </div>

          <div className="action-row">
            <button
              type="button"
              className="btn-dark-pill"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
              }}
              onClick={() => onNavigate("pos")}
            >
              <ZapIcon size={14} />
              <span>Open Quick POS</span>
            </button>
            <button
              type="button"
              className="btn-light-pill"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
              }}
              onClick={() => {
                const idx = restaurants.findIndex((r) => r.id === activeRestaurant.id);
                const next = restaurants[(idx + 1) % restaurants.length];
                if (next) onSwitchRestaurant(next.id);
              }}
            >
              <SwitchIcon />
              <span>Switch Tenant</span>
            </button>
          </div>

          <div className="mini-section-label">
            Restaurants <span>| {restaurants.length} tenants</span>
          </div>

          <div className="mini-wallets-grid">
            {restaurants.slice(0, 3).map((r) => (
              <div
                key={r.id}
                className={`mini-wallet-card ${r.id === activeRestaurant.id ? "selected" : ""}`}
                onClick={() => onSwitchRestaurant(r.id)}
              >
                <div className="mini-wallet-top">
                  <span>{r.name.split(" ")[0]}</span>
                  <span>⋮</span>
                </div>
                <div className="mini-wallet-val">{r.memberCount} staff</div>
                <div className="mini-wallet-sub">{r.subdomain}</div>
                <div className={r.status === "Active" ? "status-text-active" : "status-text-inactive"}>
                  {r.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center 2x2 KPI Grid */}
        <div className="card">
          <div className="kpi-grid-2x2">
            <div
              className="kpi-card hero-coral"
              style={{ background: activeRestaurant.accentColor }}
            >
              <div className="kpi-top">
                <span>Active Orders</span>
                <span className="kpi-icon-badge">
                  <ZapIcon />
                </span>
              </div>
              <div className="kpi-value">{activeOrdersCount}</div>
              <div className="kpi-footer">
                <span className="kpi-pill">Kitchen Live</span>
                <span>In {activeRestaurant.name}</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span>Total Orders</span>
                <span className="kpi-icon-badge">
                  <CheckCircleIcon />
                </span>
              </div>
              <div className="kpi-value">{scopedOrders.length}</div>
              <div className="kpi-footer">
                <span className="trend-pill-up">↑ 9%</span>
                <span>Today</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span>Avg Order Value</span>
                <span className="kpi-icon-badge">
                  <LockIcon />
                </span>
              </div>
              <div className="kpi-value">
                {cur}
                {avgOrderValue.toFixed(0)}
              </div>
              <div className="kpi-footer">
                <span className="trend-pill-up">↑ 4%</span>
                <span>Per bill</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span>Tenant Isolation</span>
                <span className="kpi-icon-badge">
                  <ShieldIcon size={15} />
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
              <h2 className="card-title">Sales Analytics</h2>
              <div className="card-sub">Dine-In vs Takeaway order volume</div>
            </div>
          </div>

          <div className="chart-inner">
            <div className="chart-header">
              <span>Weekly Order Mix</span>
              <div className="chart-legend">
                <span>
                  <i className="legend-dot" style={{ background: activeRestaurant.accentColor }} />
                  Takeaway
                </span>
                <span>
                  <i className="legend-dot" style={{ background: "#18181b" }} />
                  Dine-In
                </span>
              </div>
            </div>

            <div className="bars-row">
              {DAILY_REVENUE.map((d) => (
                <div key={d.day} className="bar-col">
                  <div className="bar-stack" style={{ height: "130px" }}>
                    <div
                      className="bar-top-coral"
                      style={{ height: `${d.takeawayPct}%` }}
                    />
                    <div className="bar-bottom-dark" style={{ height: `${d.dineInPct}%` }} />
                  </div>
                  <span className="bar-label">{d.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Row 2: Popular Dishes + Recent Transactions */}
      <section className="bento-bottom">
        <div className="left-stack">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Order Status Overview</h2>
              <button
                type="button"
                className="btn-light-pill"
                style={{ padding: "5px 12px", fontSize: "12px" }}
                onClick={() => onNavigate("orders")}
              >
                View Orders
              </button>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${scopedOrders.length ? Math.round(((scopedOrders.length - activeOrdersCount) / scopedOrders.length) * 100) : 0}%`,
                  background: activeRestaurant.accentColor,
                }}
              />
            </div>
            <div className="progress-meta">
              <span>
                <strong>{scopedOrders.length - activeOrdersCount}</strong> completed
              </span>
              <strong>{activeOrdersCount} active</strong>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Popular Menu Items</h2>
              <button
                type="button"
                className="btn-light-pill"
                style={{ padding: "6px 12px", fontSize: "12px" }}
                onClick={() => onNavigate("menu")}
              >
                + Menu
              </button>
            </div>

            {popularDishes.length === 0 ? (
              <p className="card-sub" style={{ margin: "8px 0 0" }}>
                No menu items yet for {activeRestaurant.name}. Add dishes in Menu Management.
              </p>
            ) : (
              <div className="db-cards-row">
                {popularDishes.map((dish, idx) => (
                  <div
                    key={dish.id}
                    className={`db-card ${idx === 0 ? "dark" : "coral"}`}
                    style={{
                      cursor: "pointer",
                      background: idx === 1 ? activeRestaurant.accentColor : undefined,
                    }}
                    onClick={() => onNavigate("pos")}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span className="db-chip">{dish.vegType}</span>
                      <span style={{ fontSize: "12px", opacity: 0.9 }}>
                        {cur}
                        {dish.price}
                      </span>
                    </div>
                    <div>
                      <div className="db-name">{dish.name}</div>
                      <div className="db-sub">{dish.soldCount} orders served</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Transactions</h2>
            <div className="table-controls">
              <input
                className="search-input"
                placeholder="Search bill # or cashier..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select
                className="filter-select"
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                aria-label="Filter payment method"
              >
                <option value="All">Method: All</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
          </div>

          <div className="table-scroll">
            <table className="activity-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Order #</th>
                  <th>Cashier</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {filteredTxns.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "var(--text-secondary)", padding: "24px 10px" }}>
                      No transactions match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredTxns.map((txn) => (
                    <tr key={txn.id}>
                      <td style={{ fontWeight: 600 }}>{txn.id}</td>
                      <td>{txn.orderNumber}</td>
                      <td style={{ color: "var(--text-secondary)" }}>{txn.cashierName}</td>
                      <td>{txn.paymentMethod}</td>
                      <td style={{ fontWeight: 600 }}>
                        {cur}
                        {txn.amount.toFixed(2)}
                      </td>
                      <td>
                        <span
                          className={`status-dot ${txn.status === "Paid" ? "completed" : "pending"}`}
                        />
                        {txn.status}
                      </td>
                      <td style={{ color: "var(--text-secondary)" }}>{txn.createdAt}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
