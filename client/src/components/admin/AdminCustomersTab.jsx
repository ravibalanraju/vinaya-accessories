import { formatDate } from '../../utils/adminForms.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

function AdminCustomersTab({ customers, loading }) {
  return (
    <section className="admin-panel">
      <div className="admin-panel__header">
        <div>
          <p className="eyebrow">Customers</p>
          <h2>People who have interacted with the store</h2>
        </div>
      </div>

      {loading ? (
        <div className="empty-panel empty-panel--compact">Loading customers...</div>
      ) : customers.length ? (
        <div className="admin-customer-list">
          {customers.map((customer) => (
            <article key={customer._id || customer.email} className="admin-customer-card">
              <div>
                <span className="cart-card__tag">
                  {customer.ordersCount} order{customer.ordersCount === 1 ? '' : 's'}
                </span>
                <h3>{customer.name}</h3>
                <p>{customer.email}</p>
              </div>

              <div className="admin-order-card__meta">
                <div>
                  <span>Total spent</span>
                  <strong>{formatCurrency(customer.totalSpent)}</strong>
                </div>
                <div>
                  <span>Last order</span>
                  <strong>{formatDate(customer.lastOrderAt)}</strong>
                </div>
                <div>
                  <span>Joined</span>
                  <strong>{formatDate(customer.createdAt)}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-panel empty-panel--compact">
          Customer records will appear here when people register or order.
        </div>
      )}
    </section>
  )
}

export default AdminCustomersTab
