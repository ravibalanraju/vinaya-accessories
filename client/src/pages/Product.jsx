import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import QuantitySelector from '../components/QuantitySelector.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { addToCart } from '../redux/slices/cartSlice.js'
import {
  clearSelectedProduct,
  fetchProductBySlug,
  fetchProducts,
} from '../redux/slices/productSlice.js'
import { formatCurrency } from '../utils/formatCurrency.js'

function Product() {
  const { slug } = useParams()
  const dispatch = useDispatch()
  const { items, selectedProduct, detailStatus, notice, error } = useSelector(
    (state) => state.products,
  )
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState('')
  const [confirmation, setConfirmation] = useState('')

  const product =
    selectedProduct && (selectedProduct.slug === slug || selectedProduct._id === slug)
      ? selectedProduct
      : items.find((item) => item.slug === slug || item._id === slug)

  useDocumentTitle(product?.name || 'Product')

  useEffect(() => {
    dispatch(fetchProductBySlug(slug))

    if (!items.length) {
      dispatch(fetchProducts())
    }
  }, [dispatch, items.length, slug])

  useEffect(() => {
    return () => {
      dispatch(clearSelectedProduct())
    }
  }, [dispatch])

  if (detailStatus === 'loading' && !product) {
    return <div className="empty-panel">Loading product details...</div>
  }

  if (!product) {
    return (
      <div className="empty-panel">
        <p>{error || 'This piece is no longer available.'}</p>
        <Link className="button" to="/collections">
          Back to collections
        </Link>
      </div>
    )
  }

  const relatedProducts = items
    .filter((item) => item.collection === product.collection && item.slug !== product.slug)
    .slice(0, 3)
  const activeImage = product.images?.includes(selectedImage)
    ? selectedImage
    : product.images?.[0]

  return (
    <div className="page">
      {notice ? <div className="notice-banner">{notice}</div> : null}

      <section className="product-view">
        <div className="product-view__gallery">
          <div className="product-view__image">
            <img src={activeImage} alt={product.name} />
          </div>
          <div className="product-view__thumbs">
            {product.images?.map((image) => (
              <button
                key={image}
                type="button"
                className={`product-thumb${
                  activeImage === image ? ' is-active' : ''
                }`}
                onClick={() => setSelectedImage(image)}
              >
                <img src={image} alt={`${product.name} preview`} />
              </button>
            ))}
          </div>
        </div>

        <div className="product-view__content">
          <p className="eyebrow">{product.collection}</p>
          <h1 className="product-title">{product.name}</h1>
          <p className="product-copy">{product.description}</p>

          <div className="price-row">
            <strong>{formatCurrency(product.price)}</strong>
            {product.oldPrice ? <span>{formatCurrency(product.oldPrice)}</span> : null}
          </div>

          <div className="meta-grid">
            <div>
              <span>Material</span>
              <strong>{product.material}</strong>
            </div>
            <div>
              <span>Inventory</span>
              <strong>{product.inventory} ready to ship</strong>
            </div>
            <div>
              <span>Rating</span>
              <strong>
                {product.rating} / 5 from {product.reviewsCount} reviews
              </strong>
            </div>
          </div>

          <div className="purchase-row">
            <QuantitySelector
              quantity={quantity}
              max={product.inventory || 10}
              onChange={setQuantity}
            />
            <button
              type="button"
              className="button"
              onClick={() => {
                dispatch(addToCart({ product, quantity }))
                setConfirmation(`${product.name} added to cart.`)
              }}
            >
              Add to cart
            </button>
          </div>

          {confirmation ? <div className="success-banner">{confirmation}</div> : null}

          <div className="detail-panel">
            <h3>Why customers like it</h3>
            <div className="check-list">
              {product.features?.map((feature) => (
                <div key={feature} className="check-list__item">
                  {feature}
                </div>
              ))}
            </div>
          </div>

          <div className="detail-panel">
            <h3>Product details</h3>
            <ul className="details-list">
              {product.details?.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {relatedProducts.length ? (
        <section className="section section--narrow">
          <div className="section-heading">
            <p className="eyebrow">You may also like</p>
            <h2>More from the {product.collection} edit</h2>
          </div>
          <div className="product-grid">
            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}

export default Product
