import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { addToCart } from '../redux/slices/cartSlice.js'
import { formatCurrency } from '../utils/formatCurrency.js'

function ProductCard({ product }) {
  const dispatch = useDispatch()
  const [added, setAdded] = useState(false)

  function handleQuickAdd() {
    dispatch(addToCart({ product, quantity: 1 }))
    setAdded(true)

    window.setTimeout(() => {
      setAdded(false)
    }, 1200)
  }

  return (
    <article className="product-card">
      <Link className="product-card__media" to={`/product/${product.slug}`}>
        <span className="product-card__badge">Vinaya pick</span>
        <img src={product.images?.[0]} alt={product.name} loading="lazy" />
      </Link>

      <div className="product-card__content">
        <div className="product-card__meta">
          <span>{product.collection}</span>
          <span>
            {product.rating} / 5 ({product.reviewsCount})
          </span>
        </div>

        <Link className="product-card__title" to={`/product/${product.slug}`}>
          {product.name}
        </Link>

        <p className="product-card__description">{product.shortDescription}</p>

        <div className="product-card__footer">
          <div>
            <strong>{formatCurrency(product.price)}</strong>
            {product.oldPrice ? <span>{formatCurrency(product.oldPrice)}</span> : null}
          </div>

          <div className="product-card__actions">
            <button type="button" className="text-button" onClick={handleQuickAdd}>
              {added ? 'Added' : 'Quick add'}
            </button>
            <Link className="text-link" to={`/product/${product.slug}`}>
              View piece
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
