import { useState } from 'react'
import { HiOutlineMenuAlt3, HiOutlineShoppingBag, HiOutlineX } from 'react-icons/hi'
import { Link, NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { isOwnerAdmin } from '../utils/owner.js'

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const cartItems = useSelector((state) => state.cart.items)
  const storefrontSettings = useSelector((state) => state.storefront.settings)
  const userInfo = useSelector((state) => state.user.userInfo)
  const ownerAdmin = isOwnerAdmin(userInfo)

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Collections', to: '/collections' },
    { label: 'Cart', to: '/cart' },
    { label: 'Account', to: '/auth' },
  ]

  if (ownerAdmin) {
    navItems.splice(3, 0, { label: 'Admin', to: '/admin' })
  }

  let cartCount = 0
  cartItems.forEach((item) => {
    cartCount += item.quantity
  })

  function closeMenu() {
    setIsOpen(false)
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link className="brand-mark" to="/" onClick={closeMenu}>
          <span className="brand-mark__gem" aria-hidden="true">
            V
          </span>
          <span>
            <strong>{storefrontSettings.brandName}</strong>
            <small>{storefrontSettings.brandTagline}</small>
          </span>
        </Link>

        <button
          className="nav-toggle"
          type="button"
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <HiOutlineX /> : <HiOutlineMenuAlt3 />}
        </button>

        <nav className={`nav-panel ${isOpen ? 'is-open' : ''}`}>
          <div className="nav-links">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                className={({ isActive }) =>
                  `nav-link${isActive ? ' nav-link--active' : ''}`
                }
                end={item.to === '/'}
                to={item.to}
                onClick={closeMenu}
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="nav-actions">
            <Link className="cart-pill" to="/cart" onClick={closeMenu}>
              <HiOutlineShoppingBag />
              <span>{cartCount} item{cartCount === 1 ? '' : 's'}</span>
            </Link>

            {ownerAdmin ? (
              <Link className="button button--ghost button--small" to="/admin" onClick={closeMenu}>
                Admin studio
              </Link>
            ) : null}

            <Link className="button button--small" to="/auth" onClick={closeMenu}>
              {userInfo ? userInfo.name.split(' ')[0] : 'Sign in'}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  )
}

export default Navbar
