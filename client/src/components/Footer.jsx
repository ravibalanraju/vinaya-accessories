import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <p className="eyebrow">Vinaya accessories</p>
          <h2>Jewelry designed for thoughtful gifting and everyday glow.</h2>
          <p className="footer__copy">
            This starter shop pairs a clean storefront with an Express API so you
            can launch quickly and still grow into a fuller commerce workflow.
          </p>
        </div>

        <div className="footer__column">
          <span className="footer__label">Browse</span>
          <Link to="/">Home</Link>
          <Link to="/collections">Collections</Link>
          <Link to="/cart">Cart</Link>
        </div>

        <div className="footer__column">
          <span className="footer__label">Support</span>
          <span>none</span>
          <a href="tel:7806906943">7806906943</a>
          <span>Bangalore, India</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
