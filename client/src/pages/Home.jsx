import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import ProductCard from '../components/ProductCard.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import { fetchProducts } from '../redux/slices/productSlice.js'

const collectionCards = [
  {
    title: 'Everyday Gold',
    copy: 'Clean chains, soft curves, and light-catching details built for repeat wear.',
  },
  {
    title: 'Occasion Glow',
    copy: 'Elegant statement pieces with enough polish for gifting, weddings, and dinners.',
  },
  {
    title: 'Layered Essentials',
    copy: 'Stack-friendly rings and necklace sets that make styling quick and effortless.',
  },
]

const serviceCards = [
  'Ready-to-style collections for festive, gifting, and daily wear moments.',
  'Starter cart, auth, and order flow already wired into the backend structure.',
  'A calm, premium visual direction that feels launch-ready instead of placeholder.',
]

const lookbookShots = [
  {
    image: '/products/hero-editorial.jpg',
    title: 'Editorial styling',
    copy: 'Soft-focus lifestyle photography gives the homepage more warmth and aspiration.',
  },
  {
    image: '/products/aurora-cascade.jpg',
    title: 'Closer product texture',
    copy: 'Tighter shots help customers notice chain details, finish, and shine more quickly.',
  },
  {
    image: '/products/heritage-cuff.jpg',
    title: 'Giftable presentation',
    copy: 'Boxed and styled images make the collection feel more ready for real orders.',
  },
]

function Home() {
  const dispatch = useDispatch()
  const { items, status, notice } = useSelector((state) => state.products)
  const [selectedSpotlightSlug, setSelectedSpotlightSlug] = useState('')

  useDocumentTitle('')

  useEffect(() => {
    if (!items.length && status === 'idle') {
      dispatch(fetchProducts())
    }
  }, [dispatch, items.length, status])

  const featuredProducts = items.filter((product) => product.featured).slice(0, 4)
  const activeSpotlight =
    featuredProducts.find((product) => product.slug === selectedSpotlightSlug) ||
    featuredProducts[0]

  return (
    <div className="page">
      <section className="hero">
        <div className="hero__copy">
          <p className="eyebrow">Vinaya accessories</p>
          <h1>Jewelry that feels clear, graceful, and ready to sell online.</h1>
          <p className="hero__lead">
            A clean storefront for modern accessories, with a polished shopping
            flow and an Express backend you can keep growing into a live store.
          </p>
          <div className="hero__actions">
            <Link className="button" to="/collections">
              Shop collections
            </Link>
            <Link className="button button--ghost" to="/auth">
              View account
            </Link>
          </div>
          <div className="hero__stats">
            <div>
              <strong>{String(items.length || 6).padStart(2, '0')}</strong>
              <span>Curated products</span>
            </div>
            <div>
              <strong>Owner</strong>
              <span>Admin access ready</span>
            </div>
            <div>
              <strong>API</strong>
              <span>Ready for MongoDB</span>
            </div>
          </div>
        </div>

        <div className="hero__panel">
          <div className="hero-showcase">
            <article className="hero-showcase__lead">
              <img src="/products/hero-editorial.jpg" alt="Model wearing Vinaya accessories earrings" />
              <div className="hero-showcase__caption">
                <span className="hero-note__label">New visual direction</span>
                <strong>Real photography creates a stronger first impression.</strong>
              </div>
            </article>

            <div className="hero-showcase__stack">
              <article className="hero-showcase__tile">
                <img src="/products/aurora-cascade.jpg" alt="Close-up necklace photography" />
                <div>
                  <span>Product focus</span>
                  <strong>Detailed textures and cleaner luxury cues</strong>
                </div>
              </article>

              <article className="hero-showcase__tile">
                <img src="/products/rivera-drops.jpg" alt="Earring product photography" />
                <div>
                  <span>Audience pull</span>
                  <strong>More scroll-stopping imagery across mobile and desktop</strong>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <SectionHeading
          eyebrow="Store direction"
          title="A visual system that stays premium without feeling crowded."
          description="Each block is intentionally spaced and readable so the catalog stays easy to scan on desktop and mobile."
        />

        <div className="feature-grid">
          {collectionCards.map((card) => (
            <article key={card.title} className="feature-card">
              <h3>{card.title}</h3>
              <p>{card.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeading
          eyebrow="Lookbook feel"
          title="More visual storytelling for a stronger shopping mood."
          description="These photo-led panels make the brand feel more real and help visitors picture the jewelry in context."
        />

        <div className="lookbook-grid">
          {lookbookShots.map((shot) => (
            <article key={shot.title} className="lookbook-card">
              <img src={shot.image} alt={shot.title} />
              <div className="lookbook-card__copy">
                <h3>{shot.title}</h3>
                <p>{shot.copy}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section section--narrow">
        <SectionHeading
          eyebrow="Interactive spotlight"
          title="Tap through the signature pieces and lead visitors deeper into the catalog."
          description="This section makes the homepage feel more alive, while still keeping the layout clean and easy to browse."
        />

        {activeSpotlight ? (
          <div className="spotlight-panel">
            <div className="spotlight-panel__media">
              <img src={activeSpotlight.images?.[0]} alt={activeSpotlight.name} />
            </div>

            <div className="spotlight-panel__content">
              <div className="chip-row">
                {featuredProducts.map((product) => (
                  <button
                    key={product.slug}
                    type="button"
                    className={`chip${
                      activeSpotlight.slug === product.slug ? ' chip--active' : ''
                    }`}
                    onClick={() => setSelectedSpotlightSlug(product.slug)}
                  >
                    {product.name}
                  </button>
                ))}
              </div>

              <p className="eyebrow">{activeSpotlight.collection}</p>
              <h2>{activeSpotlight.name}</h2>
              <p className="product-copy">{activeSpotlight.description}</p>

              <div className="meta-grid">
                <div>
                  <span>Price</span>
                  <strong>{formatCurrency(activeSpotlight.price)}</strong>
                </div>
                <div>
                  <span>Material</span>
                  <strong>{activeSpotlight.material}</strong>
                </div>
                <div>
                  <span>Audience signal</span>
                  <strong>{activeSpotlight.rating} / 5 rating</strong>
                </div>
              </div>

              <div className="hero__actions">
                <Link className="button" to={`/product/${activeSpotlight.slug}`}>
                  View spotlight piece
                </Link>
                <Link className="button button--ghost" to="/collections">
                  Explore full catalog
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <section className="section section--narrow">
        <SectionHeading
          eyebrow="Featured edit"
          title="Pieces curated for a calm first impression."
          description="Your homepage collection can later be controlled from the backend, but this starter set already has a balanced mix."
        />

        {notice ? <div className="notice-banner">{notice}</div> : null}

        {status === 'loading' && !items.length ? (
          <div className="empty-panel">Loading the Vinaya collection...</div>
        ) : (
          <div className="product-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="split-panel">
          <div>
            <p className="eyebrow">Why this setup works</p>
            <h2>Clear structure now, easy scaling later.</h2>
            <p>
              You asked for something clean enough to make live. The frontend is
              intentionally simple to maintain, and the backend already includes
              auth, orders, cart syncing, and admin routes.
            </p>
          </div>

          <div className="check-list">
            {serviceCards.map((item) => (
              <div key={item} className="check-list__item">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
