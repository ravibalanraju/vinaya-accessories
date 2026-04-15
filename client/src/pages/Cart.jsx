import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import QuantitySelector from '../components/QuantitySelector.jsx'
import useCartTotals from '../hooks/useCartTotals.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { clearCart, removeFromCart, updateQuantity } from '../redux/slices/cartSlice.js'
import api from '../utils/api.js'
import { formatCurrency } from '../utils/formatCurrency.js'

function Cart() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const items = useSelector((state) => state.cart.items)
  const userInfo = useSelector((state) => state.user.userInfo)
  const { subtotal, itemCount } = useCartTotals(items)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  useDocumentTitle('Cart')

  const shipping = itemCount ? (subtotal >= 250 ? 0 : 12) : 0
  const total = subtotal + shipping

  async function handleCheckout() {
    if (!userInfo) {
      navigate('/auth?redirect=/cart')
      return
    }

    setIsSubmitting(true)
    setMessage('')

    try {
      const { data } = await api.post('/orders', {
        items,
        subtotal,
        shipping,
        total,
        shippingAddress: {
          line1: 'Vinaya online order',
          city: 'Bangalore',
          note: 'Starter storefront checkout',
        },
      })

      setMessage(`Order ${data.order.reference} placed successfully.`)
      dispatch(clearCart())
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to place the order right now.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!items.length) {
    return (
      <div className="empty-panel">
        <h1>{message ? 'Order placed' : 'Your cart is empty'}</h1>
        <p>
          {message ||
            'Add a few signature pieces to see totals and checkout details here.'}
        </p>
        <Link className="button" to="/collections">
          Continue browsing
        </Link>
      </div>
    )
  }

  return (
    <div className="page cart-layout">
      <section className="cart-items">
        <div className="section-heading">
          <p className="eyebrow">Cart</p>
          <h1 className="page-title">A calm checkout view for review before ordering.</h1>
        </div>

        <div className="cart-list">
          {items.map((item) => (
            <article key={item.productId} className="cart-card">
              <img src={item.image} alt={item.name} />

              <div className="cart-card__content">
                <div>
                  <span className="cart-card__tag">{item.collection}</span>
                  <h3>{item.name}</h3>
                  <p>{formatCurrency(item.price)}</p>
                </div>

                <div className="cart-card__actions">
                  <QuantitySelector
                    quantity={item.quantity}
                    onChange={(quantity) =>
                      dispatch(updateQuantity({ productId: item.productId, quantity }))
                    }
                  />
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => dispatch(removeFromCart(item.productId))}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <aside className="order-summary">
        <div className="order-summary__card">
          <p className="eyebrow">Summary</p>
          <div className="summary-row">
            <span>Items ({itemCount})</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <strong>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</strong>
          </div>
          <div className="summary-row summary-row--total">
            <span>Total</span>
            <strong>{formatCurrency(total)}</strong>
          </div>

          <button
            type="button"
            className="button"
            disabled={isSubmitting}
            onClick={handleCheckout}
          >
            {userInfo ? (isSubmitting ? 'Placing order...' : 'Place order') : 'Sign in to checkout'}
          </button>

          <button
            type="button"
            className="button button--ghost"
            onClick={() => dispatch(clearCart())}
          >
            Clear cart
          </button>

          <p className="summary-note">
            {userInfo
              ? `Signed in as ${userInfo.email}`
              : 'Sign in to use the starter order flow and save demo orders.'}
          </p>

          {message ? (
            <div
              className={
                message.includes('successfully') ? 'success-banner' : 'notice-banner'
              }
            >
              {message}
            </div>
          ) : null}
        </div>
      </aside>
    </div>
  )
}

export default Cart
