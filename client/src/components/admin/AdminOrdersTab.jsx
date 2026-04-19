import { orderStatusOptions, formatDate } from '../../utils/adminForms.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

function AdminOrdersTab({
  handleOrderStatusUpdate,
  loading,
  orderFilter,
  savingContext,
  setOrderFilter,
  visibleOrders,
}) {
  return (
    <section className="admin-panel">
      <div className="admin-panel__header">
        <div>
          <p className="eyebrow">Orders</p>
          <h2>Track delivery progress and follow-up</h2>
        </div>

        <label className="admin-search">
          <span>Status</span>
          <select value={orderFilter} onChange={(event) => setOrderFilter(event.target.value)}>
            <option value="All">All orders</option>
            {orderStatusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <div className="empty-panel empty-panel--compact">Loading orders...</div>
      ) : visibleOrders.length ? (
        <div className="admin-order-list">
          {visibleOrders.map((order) => (
            <article key={order._id || order.reference} className="admin-order-card">
              <div className="admin-order-card__header">
                <div>
                  <span className="cart-card__tag">{order.reference}</span>
                  <h3>{order.customerName}</h3>
                  <p>{order.customerEmail}</p>
                </div>

                <div className="admin-order-card__status">
                  <span>{formatCurrency(order.total)}</span>
                  <select
                    value={order.status}
                    onChange={(event) =>
                      handleOrderStatusUpdate(order._id || order.reference, event.target.value)
                    }
                    disabled={savingContext === `order-${order._id || order.reference}`}
                  >
                    {orderStatusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-order-card__meta">
                <div>
                  <span>Created</span>
                  <strong>{formatDate(order.createdAt)}</strong>
                </div>
                <div>
                  <span>Shipping</span>
                  <strong>
                    {order.shippingAddress?.line1 || 'Address pending'}
                    {order.shippingAddress?.city ? `, ${order.shippingAddress.city}` : ''}
                  </strong>
                </div>
                <div>
                  <span>Items</span>
                  <strong>{order.items.length}</strong>
                </div>
              </div>

              <div className="admin-order-items">
                {order.items.map((item) => (
                  <div key={`${order.reference}-${item.slug || item.productId}`} className="admin-order-item">
                    <span>
                      {item.name} x {item.quantity}
                    </span>
                    <strong>{formatCurrency(item.price * item.quantity)}</strong>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-panel empty-panel--compact">
          No orders match this filter yet.
        </div>
      )}
    </section>
  )
}

export default AdminOrdersTab
