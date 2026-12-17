import { useMemo, useState } from "react";
import { EmptyState } from "../../components/ui/EmptyState";
import { Modal } from "../../components/ui/Modal";
import { ROLE_PERMISSION_MATRIX } from "../../services/mockData";
import type { BillingTransaction, RestaurantTenant, RoleName } from "../../types";

interface BillingPageProps {
  activeRestaurant: RestaurantTenant;
  transactions: BillingTransaction[];
  currentUserRole: RoleName;
  onRefundTransaction: (txnId: string) => void;
  onNotify: (tone: "success" | "error" | "info", title: string, desc?: string) => void;
}

export function BillingPage({
  activeRestaurant,
  transactions,
  currentUserRole,
  onRefundTransaction,
  onNotify,
}: BillingPageProps) {
  const [methodFilter, setMethodFilter] = useState("All");
  const [refundTarget, setRefundTarget] = useState<BillingTransaction | null>(null);

  const canRefund = ROLE_PERMISSION_MATRIX[currentUserRole].includes("billing:edit");
  const cur = activeRestaurant.currencySymbol;

  const scopedTxns = useMemo(() => {
    return transactions
      .filter((t) => t.tenantId === activeRestaurant.id)
      .filter((t) => methodFilter === "All" || t.paymentMethod === methodFilter);
  }, [transactions, activeRestaurant.id, methodFilter]);

  const paidTotal = useMemo(
    () => scopedTxns.filter((t) => t.status === "Paid").reduce((s, t) => s + t.amount, 0),
    [scopedTxns]
  );

  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Billing &amp; Transactions</h1>
          <p className="greeting-sub">
            Daily sales history, payment records, and refunds for{" "}
            <strong>{activeRestaurant.name}</strong>
          </p>
        </div>
        <span className="trend-pill-up">
          Net Settled: {cur}
          {paidTotal.toFixed(2)}
        </span>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Transactions ({scopedTxns.length})</h2>
          <select
            className="filter-select"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
          >
            <option value="All">All Methods</option>
            <option value="Cash">Cash</option>
            <option value="UPI">UPI</option>
            <option value="Card">Card</option>
          </select>
        </div>

        {scopedTxns.length === 0 ? (
          <EmptyState
            title="No billing records"
            description="Completed POS bills will appear here."
          />
        ) : (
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
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {scopedTxns.map((txn) => (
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
                      <span className={txn.status === "Paid" ? "status-text-active" : "status-text-inactive"}>
                        {txn.status}
                      </span>
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>{txn.createdAt}</td>
                    <td>
                      {canRefund && txn.status === "Paid" ? (
                        <button
                          type="button"
                          className="btn-danger-pill"
                          onClick={() => setRefundTarget(txn)}
                        >
                          Refund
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

      <Modal
        open={Boolean(refundTarget)}
        title="Confirm Refund"
        onClose={() => setRefundTarget(null)}
      >
        {refundTarget ? (
          <div>
            <p style={{ fontSize: "13.5px", marginTop: 0 }}>
              Issue a full refund of{" "}
              <strong>
                {cur}
                {refundTarget.amount.toFixed(2)}
              </strong>{" "}
              for {refundTarget.orderNumber}?
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button type="button" className="btn-light-pill" onClick={() => setRefundTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger-pill"
                style={{ padding: "10px 16px" }}
                onClick={() => {
                  onRefundTransaction(refundTarget.id);
                  onNotify("info", "Refund processed", refundTarget.id);
                  setRefundTarget(null);
                }}
              >
                Confirm Refund
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
