import { useMemo, useState } from "react";
import { EmptyState } from "../../components/ui/EmptyState";
import { Modal } from "../../components/ui/Modal";
import type {
  CartItem,
  MenuCategory,
  MenuItem,
  PaymentMethod,
  RestaurantOrder,
  RestaurantTenant,
} from "../../types";

interface PosPageProps {
  activeRestaurant: RestaurantTenant;
  categories: MenuCategory[];
  menuItems: MenuItem[];
  cashierName: string;
  onCompleteOrder: (order: RestaurantOrder) => void;
  onNotify: (tone: "success" | "error" | "info", title: string, desc?: string) => void;
}

export function PosPage({
  activeRestaurant,
  categories,
  menuItems,
  cashierName,
  onCompleteOrder,
  onNotify,
}: PosPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [vegFilter, setVegFilter] = useState<"All" | "Veg" | "Non-Veg">("All");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderType, setOrderType] = useState<"Dine-In" | "Takeaway">("Dine-In");
  const [tableNumber, setTableNumber] = useState("T-01");
  const [discountPct, setDiscountPct] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [receiptOrder, setReceiptOrder] = useState<RestaurantOrder | null>(null);

  const scopedCategories = useMemo(
    () => categories.filter((c) => c.tenantId === activeRestaurant.id),
    [categories, activeRestaurant.id]
  );

  const scopedItems = useMemo(() => {
    return menuItems
      .filter((item) => item.tenantId === activeRestaurant.id)
      .filter((item) => {
        const matchCat = selectedCategory === "All" || item.categoryId === selectedCategory;
        const matchVeg = vegFilter === "All" || item.vegType === vegFilter;
        const q = search.trim().toLowerCase();
        const matchSearch = !q || item.name.toLowerCase().includes(q);
        return matchCat && matchVeg && matchSearch;
      });
  }, [menuItems, activeRestaurant.id, selectedCategory, vegFilter, search]);

  const subtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.menuItem.price * entry.quantity, 0),
    [cart]
  );
  const discountAmount = Math.round(((subtotal * discountPct) / 100) * 100) / 100;
  const taxable = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(((taxable * activeRestaurant.taxRatePct) / 100) * 100) / 100;
  const total = Math.round((taxable + taxAmount) * 100) / 100;

  function addToCart(item: MenuItem) {
    if (!item.available) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItem.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.menuItem.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  }

  function updateQty(itemId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((c) => (c.menuItem.id === itemId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }

  function handleGenerateBill() {
    if (cart.length === 0) {
      onNotify("error", "Cart is empty", "Tap menu items to add them to the bill.");
      return;
    }

    const orderNumber = `ORD-${Math.floor(1050 + Math.random() * 8900)}`;
    const newOrder: RestaurantOrder = {
      id: `ord_${Date.now()}`,
      orderNumber,
      tenantId: activeRestaurant.id,
      tableNumber: orderType === "Takeaway" ? "Takeaway" : tableNumber || "T-01",
      orderType,
      items: cart.map((c) => ({
        menuItemId: c.menuItem.id,
        name: c.menuItem.name,
        price: c.menuItem.price,
        quantity: c.quantity,
        vegType: c.menuItem.vegType,
      })),
      subtotal,
      discountPct,
      discountAmount,
      taxAmount,
      total,
      paymentMethod,
      status: "New",
      createdBy: cashierName,
      createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    };

    onCompleteOrder(newOrder);
    setReceiptOrder(newOrder);
    setCart([]);
    setDiscountPct(0);
    onNotify("success", `Bill ${orderNumber} generated`, `Total: ${activeRestaurant.currencySymbol}${total.toFixed(2)}`);
  }

  const cur = activeRestaurant.currencySymbol;

  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Quick Billing POS</h1>
          <p className="greeting-sub">
            Fast counter billing for <strong>{activeRestaurant.name}</strong> (Tax:{" "}
            {activeRestaurant.taxRatePct}%)
          </p>
        </div>
        <span className="trend-pill-up">● Touch-Ready Counter Mode</span>
      </div>

      <div className="pos-grid">
        {/* Left: Menu Selection */}
        <div className="card">
          <div className="card-header" style={{ flexWrap: "wrap" }}>
            <input
              className="search-input"
              style={{ flex: 1, minWidth: "180px" }}
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="filter-select"
              value={vegFilter}
              onChange={(e) => setVegFilter(e.target.value as "All" | "Veg" | "Non-Veg")}
              aria-label="Filter veg or non-veg"
            >
              <option value="All">All Dishes</option>
              <option value="Veg">Veg Only</option>
              <option value="Non-Veg">Non-Veg Only</option>
            </select>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" }}>
            <button
              type="button"
              className={selectedCategory === "All" ? "btn-dark-pill" : "btn-light-pill"}
              style={{ padding: "7px 14px", fontSize: "12.5px" }}
              onClick={() => setSelectedCategory("All")}
            >
              All
            </button>
            {scopedCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={selectedCategory === cat.id ? "btn-dark-pill" : "btn-light-pill"}
                style={{ padding: "7px 14px", fontSize: "12.5px" }}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {scopedItems.length === 0 ? (
            <EmptyState
              title="No menu items found"
              description="Add items in Menu Management or clear your search filters."
            />
          ) : (
            <div className="pos-items-grid">
              {scopedItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="pos-item-card"
                  disabled={!item.available}
                  onClick={() => addToCart(item)}
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      style={{
                        width: "100%",
                        height: "76px",
                        objectFit: "cover",
                        borderRadius: "10px",
                      }}
                    />
                  ) : null}
                  <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
                    <span
                      className={`veg-indicator ${item.vegType === "Non-Veg" ? "nonveg" : ""}`}
                      title={item.vegType}
                    />
                    <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
                      {item.available ? "Tap to add" : "Out of stock"}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: "14px" }}>{item.name}</div>
                  <div style={{ fontWeight: 700, color: "var(--accent-coral)", fontSize: "15px" }}>
                    {cur}
                    {item.price.toFixed(0)}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Active Cart & Billing */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Current Bill ({cart.reduce((s, i) => s + i.quantity, 0)} items)</h2>
            {cart.length > 0 ? (
              <button
                type="button"
                className="btn-danger-pill"
                onClick={() => setCart([])}
              >
                Clear
              </button>
            ) : null}
          </div>

          <div className="grid-2" style={{ marginBottom: "10px" }}>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Order Type</label>
              <select
                value={orderType}
                onChange={(e) => setOrderType(e.target.value as "Dine-In" | "Takeaway")}
              >
                <option value="Dine-In">Dine-In</option>
                <option value="Takeaway">Takeaway</option>
              </select>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Table / Counter</label>
              <input
                value={orderType === "Takeaway" ? "Takeaway" : tableNumber}
                disabled={orderType === "Takeaway"}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="T-01"
              />
            </div>
          </div>

          {cart.length === 0 ? (
            <EmptyState
              title="No items in cart"
              description="Select dishes on the left to start billing."
            />
          ) : (
            <div style={{ maxHeight: "260px", overflowY: "auto", marginBottom: "12px" }}>
              {cart.map((entry) => (
                <div key={entry.menuItem.id} className="pos-cart-row">
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: "13.5px" }}>{entry.menuItem.name}</div>
                    <div className="card-sub">
                      {cur}
                      {entry.menuItem.price} × {entry.quantity} = {cur}
                      {(entry.menuItem.price * entry.quantity).toFixed(2)}
                    </div>
                  </div>
                  <div className="qty-stepper">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateQty(entry.menuItem.id, -1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span style={{ fontWeight: 600, fontSize: "13px", minWidth: "18px", textAlign: "center" }}>
                      {entry.quantity}
                    </span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateQty(entry.menuItem.id, 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="field" style={{ marginBottom: "10px" }}>
            <label>Discount (%)</label>
            <input
              type="number"
              min={0}
              max={50}
              value={discountPct}
              onChange={(e) => setDiscountPct(Math.max(0, Math.min(50, Number(e.target.value))))}
            />
          </div>

          <div style={{ fontSize: "13px", display: "flex", flexDirection: "column", gap: "6px", marginBottom: "12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span className="card-sub">Subtotal</span>
              <strong>
                {cur}
                {subtotal.toFixed(2)}
              </strong>
            </div>
            {discountAmount > 0 ? (
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--success)" }}>
                <span>Discount ({discountPct}%)</span>
                <strong>
                  -{cur}
                  {discountAmount.toFixed(2)}
                </strong>
              </div>
            ) : null}
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span className="card-sub">GST / Tax ({activeRestaurant.taxRatePct}%)</span>
              <strong>
                {cur}
                {taxAmount.toFixed(2)}
              </strong>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "17px",
                paddingTop: "8px",
                borderTop: "1px solid var(--border-light)",
              }}
            >
              <strong>Grand Total</strong>
              <strong style={{ color: "var(--accent-coral)" }}>
                {cur}
                {total.toFixed(2)}
              </strong>
            </div>
          </div>

          <div style={{ fontSize: "12px", fontWeight: 600 }}>Payment Method</div>
          <div className="payment-pills">
            {(["Cash", "UPI", "Card"] as PaymentMethod[]).map((method) => (
              <button
                key={method}
                type="button"
                className={paymentMethod === method ? "btn-dark-pill" : "btn-light-pill"}
                style={{ padding: "8px 10px", fontSize: "12.5px" }}
                onClick={() => setPaymentMethod(method)}
              >
                {method}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="auth-btn-coral"
            style={{ marginTop: 0 }}
            onClick={handleGenerateBill}
          >
            Generate Bill &amp; Confirm Order
          </button>
        </div>
      </div>

      {/* Print-Ready Receipt Modal */}
      <Modal
        open={Boolean(receiptOrder)}
        title="Order Confirmed — Receipt Ready"
        subtitle={receiptOrder ? `${receiptOrder.orderNumber} · ${receiptOrder.paymentMethod}` : undefined}
        onClose={() => setReceiptOrder(null)}
      >
        {receiptOrder ? (
          <div>
            <div className="receipt-box">
              <div style={{ textAlign: "center", marginBottom: "12px" }}>
                <strong style={{ fontSize: "16px" }}>{activeRestaurant.name}</strong>
                <div style={{ fontSize: "11.5px", color: "#6b7280" }}>{activeRestaurant.address}</div>
                <div style={{ fontSize: "11.5px", color: "#6b7280" }}>
                  {receiptOrder.orderNumber} · {receiptOrder.tableNumber} · {receiptOrder.createdAt}
                </div>
              </div>
              <div style={{ borderTop: "1px dashed #d1d5db", borderBottom: "1px dashed #d1d5db", padding: "8px 0", marginBottom: "8px" }}>
                {receiptOrder.items.map((line) => (
                  <div key={line.menuItemId} style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <span>
                      {line.name} × {line.quantity}
                    </span>
                    <span>
                      {cur}
                      {(line.price * line.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Subtotal</span>
                <span>
                  {cur}
                  {receiptOrder.subtotal.toFixed(2)}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Tax</span>
                <span>
                  {cur}
                  {receiptOrder.taxAmount.toFixed(2)}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "15px", marginTop: "6px" }}>
                <span>Total ({receiptOrder.paymentMethod})</span>
                <span>
                  {cur}
                  {receiptOrder.total.toFixed(2)}
                </span>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "16px" }}>
              <button type="button" className="btn-light-pill" onClick={() => window.print()}>
                Print Receipt
              </button>
              <button type="button" className="btn-dark-pill" onClick={() => setReceiptOrder(null)}>
                Done
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
