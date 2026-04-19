import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import SectionHeading from '../components/SectionHeading.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import {
  clearAuthError,
  loginUser,
  logoutUser,
  registerUser,
} from '../redux/slices/userSlice.js'
import api from '../utils/api.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import { isOwnerAdmin, OWNER_EMAIL } from '../utils/owner.js'

function Auth() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirect = searchParams.get('redirect')
  const { userInfo, loading, error } = useSelector((state) => state.user)
  const ownerAdmin = isOwnerAdmin(userInfo)

  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)

  useDocumentTitle('Account')

  useEffect(() => {
    dispatch(clearAuthError())
  }, [dispatch, mode])

  useEffect(() => {
    let ignore = false

    async function loadOrders() {
      if (!userInfo) {
        setOrders([])
        return
      }

      setOrdersLoading(true)

      try {
        const { data } = await api.get('/orders/mine')

        if (!ignore) {
          setOrders(data.orders || [])
        }
      } catch {
        if (!ignore) {
          setOrders([])
        }
      } finally {
        if (!ignore) {
          setOrdersLoading(false)
        }
      }
    }

    loadOrders()

    return () => {
      ignore = true
    }
  }, [userInfo])

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      if (mode === 'login') {
        await dispatch(
          loginUser({
            email: form.email,
            password: form.password,
          }),
        ).unwrap()
      } else {
        await dispatch(registerUser(form)).unwrap()
      }

      if (redirect) {
        navigate(redirect)
      }
    } catch {
      // Slice state already stores the error.
    }
  }

  if (userInfo) {
    return (
      <div className="page account-layout">
        <section className="account-panel">
          <SectionHeading
            eyebrow="Welcome back"
            title={`Hello, ${userInfo.name}.`}
            description="Your starter account area keeps recent orders visible and makes it easy to test the storefront flow."
          />

          <div className="account-meta">
            <div>
              <span>Email</span>
              <strong>{userInfo.email}</strong>
            </div>
            <div>
              <span>Role</span>
              <strong>{userInfo.isAdmin ? 'Admin' : 'Customer'}</strong>
            </div>
            <div>
              <span>Status</span>
              <strong>{userInfo.source === 'demo' ? 'Demo mode' : 'Live API mode'}</strong>
            </div>
          </div>

          <div className="hero__actions">
            {ownerAdmin ? (
              <Link className="button" to="/admin">
                Open admin studio
              </Link>
            ) : redirect ? (
              <Link className="button" to={redirect}>
                Continue
              </Link>
            ) : (
              <Link className="button" to="/collections">
                Continue shopping
              </Link>
            )}

            {ownerAdmin ? (
              <Link className="button button--ghost" to="/collections">
                Continue shopping
              </Link>
            ) : null}

            <button
              type="button"
              className="button button--ghost"
              onClick={() => dispatch(logoutUser())}
            >
              Sign out
            </button>
          </div>
        </section>

        <section className="account-panel">
          <div className="section-heading">
            <p className="eyebrow">Recent orders</p>
            <h2>Your saved demo orders</h2>
          </div>

          {ordersLoading ? (
            <div className="empty-panel empty-panel--compact">Loading your orders...</div>
          ) : orders.length ? (
            <div className="order-history">
              {orders.map((order) => (
                <article key={order._id} className="order-history__card">
                  <div className="summary-row">
                    <span>{order.reference}</span>
                    <strong>{formatCurrency(order.total)}</strong>
                  </div>
                  <p>
                    {order.items.length} piece{order.items.length === 1 ? '' : 's'} •{' '}
                    {order.status}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-panel empty-panel--compact">
              No orders yet. Add products to your cart and place a sample order.
            </div>
          )}
        </section>
      </div>
    )
  }

  return (
    <div className="page auth-layout">
      <section className="auth-card">
        <SectionHeading
          eyebrow="Account"
          title="Sign in or create an account."
          description="The API supports starter registration, login, profile access, cart sync, and order creation."
        />

        <div className="chip-row">
          <button
            type="button"
            className={`chip${mode === 'login' ? ' chip--active' : ''}`}
            onClick={() => setMode('login')}
          >
            Sign in
          </button>
          <button
            type="button"
            className={`chip${mode === 'register' ? ' chip--active' : ''}`}
            onClick={() => setMode('register')}
          >
            Create account
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' ? (
            <label>
              <span>Full name</span>
              <input
                type="text"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                required
              />
            </label>
          ) : null}

          <label>
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) =>
                setForm((current) => ({ ...current, email: event.target.value }))
              }
              required
            />
          </label>

          <label>
            <span>Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({ ...current, password: event.target.value }))
              }
              required
              minLength={6}
            />
          </label>

          {error ? <div className="notice-banner">{error}</div> : null}

          <button type="submit" className="button" disabled={loading}>
            {loading ? 'Working...' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
      </section>

      <aside className="auth-card auth-card--muted">
        <p className="eyebrow">Demo access</p>
        <h2>Use these starter credentials to test checkout right away.</h2>
        <div className="demo-credentials">
          <div>
            <span>Customer</span>
            <strong>hello@vinaya.com</strong>
            <small>Vinaya@123</small>
          </div>
          <div>
            <span>Admin</span>
            <strong>{OWNER_EMAIL}</strong>
            <small>Admin@123</small>
          </div>
        </div>

        <p className="summary-note">
          If you connect MongoDB, set `OWNER_PASSWORD` on the backend so your owner
          account is seeded with admin access. Until then, the starter API still
          works in demo mode so you can test the flow.
        </p>

        <Link className="text-link" to="/collections">
          Browse the collection first
        </Link>
      </aside>
    </div>
  )
}

export default Auth
