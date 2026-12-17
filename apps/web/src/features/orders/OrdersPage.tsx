import { useMemo, useState } from "react";
import { EmptyState } from "../../components/ui/EmptyState";
import { Modal } from "../../components/ui/Modal";
import type { OrderStatus, RestaurantOrder, RestaurantTenant } from "../../types";

interface OrdersPageProps {
  activeRestaurant: RestaurantTenant;
  orders: RestaurantOrder[];
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onNotify: (tone: "success" | "error" | "info", title: string, desc?: string) => void;
}

const STATUS_TABS: ("All" | OrderStatus)[] = [
  "All",
  "New",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled",
];

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  New: "Preparing",
  Preparing: "Ready",
  Ready: "Completed",
};

export function OrdersPage({
  activeRestaurant,
  orders,
  onUpdateOrderStatus,
  onNotify,
}: OrdersPageProps) {
  const [statusTab, setStatusTab] = useState<"All" | OrderStatus>("All");
  const [search, setSearch] = useState("");
  const [detailOrder, setDetailOrder] = useState<RestaurantOrder | null>(null);

  const scopedOrders = useMemo(() => {
    return orders
      .filter((o) => o.tenantId === activeRestaurant.id)
      .filter((o) => {
        const matchTab = statusTab === "All" || o.status === statusTab;
        const q = search.trim().toLowerCase();
        const matchSearch =
          !q ||
          o.orderNumber.toLowerCase().includes(q) ||
          o.tableNumber.toLowerCase().includes(q) ||
          o.createdBy.toLowerCase().includes(q);
        return matchTab && matchSearch;
      });
  }, [orders, activeRestaurant.id, statusTab, search]);

  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Order Management</h1>
          <p className="greeting-sub">
            Kitchen and counter order lifecycle for <strong>{activeRestaurant.name}</strong>
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header" style={{ flexWrap: "wrap" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                className={statusTab === tab ? "btn-dark-pill" : "btn-light-pill"}
                style={{ padding: "6px 12px", fontSize: "12px" }}
                onClick={() => setStatusTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <input
            className="search-input"
            placeholder="Search order # or table..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {scopedOrders.length === 0 ? (
          <EmptyState
            title="No orders in this status"
            description="New POS orders will appear here in real time."
          />
        ) : (
          <div className="table-scroll">
            <table className="activity-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Table / Type</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {scopedOrders.map((ord) => {
                  const next = NEXT_STATUS[ord.status];
                  return (
                    <tr key={ord.id}>
                      <td>
                        <span
                          style={{ fontWeight: 700, cursor: "pointer", color: "var(--accent-coral)" }}
                          onClick={() => setDetailOrder(ord)}
                        >
                          {ord.orderNumber}
                        </span>
                      </td>
                      <td>
                        {ord.tableNumber} · <span className="card-sub">{ord.orderType}</span>
                      </td>
                      <td>{ord.items.reduce((s, i) => s + i.quantity, 0)} items</td>
                      <td style={{ fontWeight: 600 }}>
                        {activeRestaurant.currencySymbol}
                        {ord.total.toFixed(2)}
                      </td>
                      <td>{ord.paymentMethod}</td>
                      <td>
                        <strong>{ord.status}</strong>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "6px" }}>
                          {next ? (
                            <button
                              type="button"
                              className="btn-dark-pill"
                              style={{ padding: "5px 10px", fontSize: "11.5px" }}
                              onClick={() => {
                                onUpdateOrderStatus(ord.id, next);
                                onNotify("success", `${ord.orderNumber} → ${next}`);
                              }}
                            >
                              Mark {next}
                            </button>
                          ) : null}
                          {ord.status === "New" || ord.status === "Preparing" ? (
                            <button
                              type="button"
                              className="btn-danger-pill"
                              onClick={() => {
                                onUpdateOrderStatus(ord.id, "Cancelled");
                                onNotify("info", `${ord.orderNumber} cancelled`);
                              }}
                            >
                              Cancel
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(detailOrder)}
        title={detailOrder?.orderNumber ?? "Order Details"}
        subtitle={detailOrder ? `${detailOrder.tableNumber} · ${detailOrder.createdAt}` : undefined}
        onClose={() => setDetailOrder(null)}
      >
        {detailOrder ? (
          <div style={{ fontSize: "13.5px", display: "flex", flexDirection: "column", gap: "8px" }}>
            {detailOrder.items.map((item) => (
              <div key={item.menuItemId} style={{ display: "flex", justifyContent: "space-between" }}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <strong>
                  {activeRestaurant.currencySymbol}
                  {(item.price * item.quantity).toFixed(2)}
                </strong>
              </div>
            ))}
            <div style={{ borderTop: "1px solid var(--border-light)", paddingTop: "8px", display: "flex", justifyContent: "space-between" }}>
              <strong>Total ({detailOrder.paymentMethod})</strong>
              <strong>
                {activeRestaurant.currencySymbol}
                {detailOrder.total.toFixed(2)}
              </strong>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
