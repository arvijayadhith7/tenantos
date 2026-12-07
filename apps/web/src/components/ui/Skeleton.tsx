export function DashboardSkeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }} aria-busy="true">
      <div className="skeleton-line" style={{ height: "34px", width: "260px" }} />
      <div className="bento-top">
        <div className="card">
          <div className="skeleton-line" style={{ height: "20px", width: "140px", marginBottom: "14px" }} />
          <div className="skeleton-line" style={{ height: "38px", width: "180px", marginBottom: "18px" }} />
          <div className="skeleton-line" style={{ height: "90px", width: "100%" }} />
        </div>
        <div className="card">
          <div className="kpi-grid-2x2">
            <div className="skeleton-line" style={{ height: "128px" }} />
            <div className="skeleton-line" style={{ height: "128px" }} />
            <div className="skeleton-line" style={{ height: "128px" }} />
            <div className="skeleton-line" style={{ height: "128px" }} />
          </div>
        </div>
        <div className="card">
          <div className="skeleton-line" style={{ height: "22px", width: "160px", marginBottom: "16px" }} />
          <div className="skeleton-line" style={{ height: "210px", width: "100%" }} />
        </div>
      </div>
    </div>
  );
}
