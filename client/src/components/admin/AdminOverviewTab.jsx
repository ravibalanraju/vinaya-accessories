import { formatCurrency } from '../../utils/formatCurrency.js'

function AdminOverviewTab({
  loading,
  overview,
  lowStockProducts,
  recentOrders,
}) {
  return (
    <div className="admin-overview-grid">
      <section className="admin-panel">
        <div className="admin-panel__header">
          <div>
            <p className="eyebrow">Store pulse</p>
            <h2>What needs attention right now</h2>
          </div>
        </div>

        <div className="admin-stat-grid">
          <article className="admin-stat-card">
            <span>Revenue tracked</span>
            <strong>{formatCurrency(overview.revenue)}</strong>
          </article>
          <article className="admin-stat-card">
            <span>Pending orders</span>
            <strong>{overview.pendingOrders}</strong>
          </article>
          <article className="admin-stat-card">
            <span>Low stock pieces</span>
            <strong>{overview.lowStockCount}</strong>
          </article>
          <article className="admin-stat-card">
            <span>Featured products</span>
            <strong>{overview.featuredProducts}</strong>
          </article>
          <article className="admin-stat-card">
            <span>Collections</span>
            <strong>{overview.counts.categories}</strong>
          </article>
          <article className="admin-stat-card">
            <span>Orders tracked</span>
            <strong>{overview.counts.orders}</strong>
          </article>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__header">
          <div>
            <p className="eyebrow">Low stock</p>
            <h2>Products that may need restocking</h2>
          </div>
        </div>

        {loading ? (
          <div className="empty-panel empty-panel--compact">Loading insights...</div>
        ) : lowStockProducts.length ? (
          <div className="admin-summary-list">
            {lowStockProducts.map((product) => (
              <article key={product._id || product.slug} className="admin-summary-card">
                <div>
                  <span className="cart-card__tag">{product.collection}</span>
                  <h3>{product.name}</h3>
                </div>
                <strong>{product.inventory} left</strong>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-panel empty-panel--compact">
            No low-stock alerts right now.
          </div>
        )}
      </section>

      <section className="admin-panel">
        <div className="admin-panel__header">
          <div>
            <p className="eyebrow">Recent orders</p>
            <h2>Latest customer activity</h2>
          </div>
        </div>

        {loading ? (
          <div className="empty-panel empty-panel--compact">Loading recent orders...</div>
        ) : recentOrders.length ? (
          <div className="admin-summary-list">
            {recentOrders.map((order) => (
              <article key={order._id || order.reference} className="admin-summary-card">
                <div>
                  <span className="cart-card__tag">{order.status}</span>
                  <h3>{order.reference}</h3>
                  <p>{order.customerName}</p>
                </div>
                <strong>{formatCurrency(order.total)}</strong>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-panel empty-panel--compact">
            Orders will appear here when customers start buying.
          </div>
        )}
      </section>

      <section className="admin-panel">
        <div className="admin-panel__header">
          <div>
            <p className="eyebrow">Owner checklist</p>
            <h2>Recommended next live steps</h2>
          </div>
        </div>

        <div className="check-list">
          <div className="check-list__item">
            Keep product images and pricing updated from the Products tab.
          </div>
          <div className="check-list__item">
            Use Categories to keep collections tidy before you publish ads.
          </div>
          <div className="check-list__item">
            Watch Orders and Customers so you can respond quickly once the store is live.
          </div>
          <div className="check-list__item">
            Edit Storefront content any time to refresh the homepage and footer without code changes.
          </div>
        </div>
      </section>
    </div>
  )
}

export default AdminOverviewTab
