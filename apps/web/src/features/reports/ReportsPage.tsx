import { useMemo, useState } from "react";
import type { BillingTransaction, MenuItem, RestaurantOrder, RestaurantTenant } from "../../types";

interface ReportsPageProps {
  activeRestaurant: RestaurantTenant;
  orders: RestaurantOrder[];
  transactions: BillingTransaction[];
  menuItems: MenuItem[];
}

export function ReportsPage({
  activeRestaurant,
  orders,
  transactions,
  menuItems,
}: ReportsPageProps) {
  const [period, setPeriod] = useState<"Daily" | "Weekly" | "Monthly">("Daily");
  const cur = activeRestaurant.currencySymbol;

  const scopedOrders = useMemo(
    () => orders.filter((o) => o.tenantId === activeRestaurant.id),
    [orders, activeRestaurant.id]
  );

  const scopedTxns = useMemo(
    () => transactions.filter((t) => t.tenantId === activeRestaurant.id && t.status === "Paid"),
    [transactions, activeRestaurant.id]
  );

  const topDishes = useMemo(
    () =>
      menuItems
        .filter((m) => m.tenantId === activeRestaurant.id)
        .sort((a, b) => b.soldCount - a.soldCount)
        .slice(0, 5),
    [menuItems, activeRestaurant.id]
  );

  const paymentBreakdown = useMemo(() => {
    const totals = { Cash: 0, UPI: 0, Card: 0 };
    scopedTxns.forEach((t) => {
      totals[t.paymentMethod] += t.amount;
    });
    return totals;
  }, [scopedTxns]);

  const totalRevenue = scopedTxns.reduce((s, t) => s + t.amount, 0);

  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Reports &amp; Analytics</h1>
          <p className="greeting-sub">
            {period} sales, best-selling dishes, and payment breakdown for{" "}
            <strong>{activeRestaurant.name}</strong>
          </p>
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          {(["Daily", "Weekly", "Monthly"] as const).map((p) => (
            <button
              key={p}
              type="button"
              className={period === p ? "btn-dark-pill" : "btn-light-pill"}
              style={{ padding: "7px 14px", fontSize: "12.5px" }}
              onClick={() => setPeriod(p)}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="kpi-grid-2x2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", marginBottom: "18px" }}>
        <div className="card">
          <div className="card-sub">{period} Revenue</div>
          <div className="kpi-value">
            {cur}
            {totalRevenue.toFixed(0)}
          </div>
        </div>
        <div className="card">
          <div className="card-sub">Total Orders</div>
          <div className="kpi-value">{scopedOrders.length}</div>
        </div>
        <div className="card">
          <div className="card-sub">UPI Revenue</div>
          <div className="kpi-value">
            {cur}
            {paymentBreakdown.UPI.toFixed(0)}
          </div>
        </div>
        <div className="card">
          <div className="card-sub">Card &amp; Cash</div>
          <div className="kpi-value">
            {cur}
            {(paymentBreakdown.Card + paymentBreakdown.Cash).toFixed(0)}
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title" style={{ marginBottom: "12px" }}>
          Best-Selling Menu Items
        </h2>
        <div className="table-scroll">
          <table className="activity-table">
            <thead>
              <tr>
                <th>Dish</th>
                <th>Type</th>
                <th>Price</th>
                <th>Units Sold</th>
              </tr>
            </thead>
            <tbody>
              {topDishes.map((dish) => (
                <tr key={dish.id}>
                  <td style={{ fontWeight: 600 }}>{dish.name}</td>
                  <td>{dish.vegType}</td>
                  <td>
                    {cur}
                    {dish.price}
                  </td>
                  <td style={{ fontWeight: 700, color: "var(--accent-coral)" }}>{dish.soldCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
