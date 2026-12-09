// Small reusable stat tile
function StatTile({ icon, label, value, sub, tone = "dark" }) {
  return (
    // CHANGED: col-md-4 gives 3 tiles per row on tablets (was jumping from 2 to 3 only on large screens)
    <div className="col-6 col-md-4">
      <div className="card border-0 shadow-sm rounded-4 h-100">
        {/* CHANGED: smaller padding on phones (p-2), normal on bigger screens (p-sm-3) */}
        <div className="card-body p-2 p-sm-3">
          <div className="d-flex align-items-center gap-2 mb-2">
            <span
              className={`d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0 bg-${tone} bg-opacity-10 text-${tone}`}
              style={{ width: 30, height: 30 }}
            >
              <i className={icon}></i>
            </span>
            {/* CHANGED: long labels get cut with "..." instead of breaking the layout.
                minWidth: 0 is REQUIRED for text-truncate to work inside a flex row */}
            <span
              className="text-secondary text-truncate"
              style={{ minWidth: 0, fontSize: "0.8rem" }}
              title={label}
            >
              {label}
            </span>
          </div>

          {/* CHANGED: font size shrinks automatically on small screens (between 1.05rem and 1.5rem),
              so numbers like "LKR 1,250,000" don't overflow the card */}
          <div
            className="fw-bold text-dark text-truncate"
            style={{ fontSize: "clamp(1.05rem, 4.6vw, 1.5rem)" }}
            title={String(value)}
          >
            {value}
          </div>

          {sub && (
            <div className="text-muted" style={{ fontSize: "0.72rem", lineHeight: 1.3 }}>
              {sub}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SellerDashboardStats({ stats, loading }) {
  // Loading placeholder
  if (loading) {
    return (
      // CHANGED: px-2 px-sm-3 gives a little less side space on phones
      <div className="container my-3 my-md-4 px-2 px-sm-3">
        <div className="row g-2 g-sm-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="col-6 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 placeholder-glow">
                <div className="card-body p-3" style={{ minHeight: 100 }}>
                  <span className="placeholder col-6 mb-3"></span>
                  <span className="placeholder col-8 placeholder-lg"></span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Stats failed to load or not available yet
  if (!stats) return null;

  const money = (n) => `LKR ${Number(n || 0).toLocaleString()}`;
  const topProducts = stats.topProducts || [];
  // Used to scale the bars in the "Top selling" list
  const maxSold = Math.max(...topProducts.map((p) => p.soldCount), 1);

  return (
    <div className="container my-3 my-md-4 px-2 px-sm-3">
      <div className="mb-3">
        <h4 className="fw-bold mb-0 fs-5 fs-md-4">Dashboard</h4>
        <p className="text-muted small mb-0">A quick look at how your shop is doing</p>
      </div>

      {/* CHANGED: g-2 on phones (tighter gaps), g-3 on bigger screens */}
      <div className="row g-2 g-sm-3">
        <StatTile
          icon="fi fi-rr-boxes"
          label="Total Products"
          value={stats.totalProducts}
          sub={`${stats.activeProducts} active · ${stats.inactiveProducts} inactive`}
        />
        <StatTile
          icon="fi fi-rr-shopping-bag"
          label="Items Sold"
          value={Number(stats.totalSold).toLocaleString()}
          tone="success"
        />
        <StatTile
          icon="fi fi-rr-coins"
          label="Est. Revenue"
          value={money(stats.revenue)}
          sub="Sold × current price"
          tone="primary"
        />
        <StatTile
          icon="fi fi-rr-warehouse-alt"
          label="Inventory Value"
          value={money(stats.inventoryValue)}
          sub="Active stock on hand"
          tone="secondary"
        />
        <StatTile
          icon="fi fi-rr-triangle-warning"
          label="Low Stock"
          value={stats.lowStock}
          sub="Less than 5 left"
          tone="warning"
        />
        <StatTile
          icon="fi fi-rr-box-open"
          label="Out of Stock"
          value={stats.outOfStock}
          sub="Needs restock"
          tone="danger"
        />
      </div>

      {/* Top selling products */}
      <div className="card border-0 shadow-sm rounded-4 mt-3">
        <div className="card-body p-3 p-md-4">
          <h6 className="fw-bold mb-3">Top Selling Products</h6>

          {topProducts.length === 0 ? (
            <p className="text-muted small mb-0">
              No sales yet. Your best sellers will appear here.
            </p>
          ) : (
            <div className="d-flex flex-column gap-3">
              {topProducts.map((p, i) => (
                <div key={p._id} className="d-flex align-items-center gap-2 gap-sm-3">
                  {/* Rank number */}
                  <span
                    className="fw-bold text-muted text-center flex-shrink-0"
                    style={{ width: 16, fontSize: "0.85rem" }}
                  >
                    {i + 1}
                  </span>

                  {/* CHANGED: image is slightly smaller on phones and never shrinks */}
                  <img
                    src={p.image}
                    alt={p.productName}
                    className="rounded-3 border flex-shrink-0"
                    style={{ width: 40, height: 40, objectFit: "cover" }}
                  />

                  {/* Name + bar. minWidth: 0 lets the long name be cut with "..." */}
                  <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <div className="d-flex justify-content-between align-items-baseline gap-2">
                      <span
                        className="fw-semibold text-truncate"
                        style={{ minWidth: 0, fontSize: "0.9rem" }}
                        title={p.productName}
                      >
                        {p.productName}
                      </span>
                      <span
                        className="text-secondary flex-shrink-0"
                        style={{ fontSize: "0.75rem" }}
                      >
                        {p.soldCount} sold
                      </span>
                    </div>

                    <div className="progress mt-1" style={{ height: 6 }}>
                      <div
                        className="progress-bar bg-success"
                        style={{ width: `${(p.soldCount / maxSold) * 100}%` }}
                      ></div>
                    </div>

                    {/* NEW: on phones the revenue shows here, under the bar
                        (before, it was completely hidden on small screens) */}
                    <div
                      className="text-dark fw-semibold d-sm-none mt-1"
                      style={{ fontSize: "0.75rem" }}
                    >
                      {money(p.revenue)}
                    </div>
                  </div>

                  {/* On bigger screens the revenue shows on the right side, as before */}
                  <span
                    className="small fw-semibold text-dark d-none d-sm-inline flex-shrink-0 text-end"
                    style={{ minWidth: 90 }}
                  >
                    {money(p.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}