import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'

function Footer() {
  const storefrontSettings = useSelector((state) => state.storefront.settings)

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <p className="eyebrow">{storefrontSettings.brandName}</p>
          <h2>{storefrontSettings.footerHeading}</h2>
          <p className="footer__copy">{storefrontSettings.footerCopy}</p>
        </div>

        <div className="footer__column">
          <span className="footer__label">Browse</span>
          <Link to="/">Home</Link>
          <Link to="/collections">Collections</Link>
          <Link to="/cart">Cart</Link>
        </div>

        <div className="footer__column">
          <span className="footer__label">Support</span>
          <span>{storefrontSettings.supportEmail}</span>
          <a href={`tel:${storefrontSettings.supportPhone}`}>
            {storefrontSettings.supportPhone}
          </a>
          <span>{storefrontSettings.supportLocation}</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
