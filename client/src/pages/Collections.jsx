import { useDeferredValue, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import ProductCard from '../components/ProductCard.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { fetchProducts } from '../redux/slices/productSlice.js'

function Collections() {
  const dispatch = useDispatch()
  const { items, status, notice } = useSelector((state) => state.products)
  const [query, setQuery] = useState('')
  const [collection, setCollection] = useState('All')
  const [sortBy, setSortBy] = useState('featured')
  const deferredQuery = useDeferredValue(query)

  useDocumentTitle('Collections')

  useEffect(() => {
    if (!items.length && status === 'idle') {
      dispatch(fetchProducts())
    }
  }, [dispatch, items.length, status])

  const collections = ['All']
  items.forEach((product) => {
    if (!collections.includes(product.collection)) {
      collections.push(product.collection)
    }
  })

  let filteredProducts = items.filter((product) => {
    const matchesCollection =
      collection === 'All' || product.collection === collection
    const searchTarget = `${product.name} ${product.collection} ${product.shortDescription}`
    const matchesQuery = searchTarget
      .toLowerCase()
      .includes(deferredQuery.trim().toLowerCase())

    return matchesCollection && matchesQuery
  })

  filteredProducts = [...filteredProducts].sort((left, right) => {
    if (sortBy === 'price-low') {
      return left.price - right.price
    }

    if (sortBy === 'price-high') {
      return right.price - left.price
    }

    if (sortBy === 'name') {
      return left.name.localeCompare(right.name)
    }

    return Number(right.featured) - Number(left.featured)
  })

  return (
    <div className="page">
      <section className="page-hero">
        <SectionHeading
          eyebrow="Collections"
          title="A calm catalog view with just enough filtering."
          description="Search, sort, and browse across categories without losing the airy premium feel of the store."
        />

        <div className="collection-banner">
          <div className="collection-banner__copy">
            <span className="eyebrow">Visual refresh</span>
            <h3>Styled photography helps the catalog feel more premium and trustworthy.</h3>
            <p>
              Close-ups, editorial shots, and gift-ready product imagery make the
              collection more persuasive for first-time visitors.
            </p>
          </div>
          <div className="collection-banner__media">
            <img src="/products/aurora-alt.jpg" alt="Necklace styling close-up" />
            <img src="/products/heritage-cuff.jpg" alt="Bracelet presentation photography" />
          </div>
        </div>

        <div className="toolbar">
          <label className="toolbar__field">
            <span>Search</span>
            <input
              type="search"
              placeholder="Search necklace, earrings, layered..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>

          <label className="toolbar__field toolbar__field--small">
            <span>Sort</span>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="featured">Featured first</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>

        <div className="chip-row">
          {collections.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip${collection === item ? ' chip--active' : ''}`}
              onClick={() => setCollection(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {notice ? <div className="notice-banner">{notice}</div> : null}

      {status === 'loading' && !items.length ? (
        <div className="empty-panel">Loading the Vinaya catalog...</div>
      ) : filteredProducts.length ? (
        <section className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </section>
      ) : (
        <div className="empty-panel">
          No pieces match that search yet. Try a different keyword or collection.
        </div>
      )}
    </div>
  )
}

export default Collections
