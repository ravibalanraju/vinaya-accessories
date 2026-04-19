import { useDeferredValue, useEffect, useState } from 'react'
import SectionHeading from '../components/SectionHeading.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import api from '../utils/api.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import { OWNER_EMAIL } from '../utils/owner.js'

const collectionOptions = ['Necklaces', 'Earrings', 'Bracelets', 'Rings']

const emptyForm = {
  name: '',
  slug: '',
  collection: 'Necklaces',
  categorySlug: 'necklaces',
  shortDescription: '',
  description: '',
  material: '',
  price: '',
  oldPrice: '',
  inventory: '',
  rating: '4.8',
  reviewsCount: '0',
  images: '/products/aurora-cascade.jpg',
  features: 'Gift-ready box\nDaily wear appeal',
  details: 'Add your product details here',
  featured: true,
}

function textToList(text) {
  return text
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function listToText(items) {
  return Array.isArray(items) ? items.join('\n') : ''
}

function createFormFromProduct(product) {
  return {
    name: product.name || '',
    slug: product.slug || '',
    collection: product.collection || 'Necklaces',
    categorySlug: product.category?.slug || product.collection?.toLowerCase() || 'necklaces',
    shortDescription: product.shortDescription || '',
    description: product.description || '',
    material: product.material || '',
    price: product.price ?? '',
    oldPrice: product.oldPrice ?? '',
    inventory: product.inventory ?? '',
    rating: product.rating ?? '4.8',
    reviewsCount: product.reviewsCount ?? '0',
    images: (product.images || []).join(', '),
    features: listToText(product.features),
    details: listToText(product.details),
    featured: Boolean(product.featured),
  }
}

async function requestAdminDashboard() {
  const [overviewResponse, productsResponse] = await Promise.all([
    api.get('/admin/overview'),
    api.get('/products'),
  ])

  return {
    overview: overviewResponse.data,
    products: productsResponse.data.products || [],
  }
}

function Admin() {
  const [overview, setOverview] = useState({
    counts: { products: 0, orders: 0, users: 0 },
    source: 'demo',
  })
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState('')
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)
  const [form, setForm] = useState(emptyForm)

  useDocumentTitle('Admin')

  async function loadDashboardData() {
    setLoading(true)
    setError('')

    try {
      const dashboard = await requestAdminDashboard()
      setOverview(dashboard.overview)
      setProducts(dashboard.products)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to load the admin studio right now.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let ignore = false

    async function loadInitialDashboard() {
      setLoading(true)
      setError('')

      try {
        const dashboard = await requestAdminDashboard()

        if (!ignore) {
          setOverview(dashboard.overview)
          setProducts(dashboard.products)
        }
      } catch (requestError) {
        if (!ignore) {
          setError(
            requestError.response?.data?.message ||
              'Unable to load the admin studio right now.',
          )
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadInitialDashboard()

    return () => {
      ignore = true
    }
  }, [])

  function handleChange(event) {
    const { name, value, type, checked } = event.target

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    const payload = {
      ...form,
      images: textToList(form.images),
      features: textToList(form.features),
      details: textToList(form.details),
    }

    try {
      if (editingId) {
        await api.put(`/admin/products/${editingId}`, payload)
        setMessage('Product updated successfully.')
      } else {
        await api.post('/admin/products', payload)
        setMessage('Product added successfully.')
      }

      setEditingId('')
      setForm(emptyForm)
      await loadDashboardData()
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to save this product right now.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(product) {
    const shouldDelete = window.confirm(`Remove "${product.name}" from the catalog?`)

    if (!shouldDelete) {
      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {
      await api.delete(`/admin/products/${product._id || product.slug}`)
      setMessage('Product removed successfully.')

      if (editingId === product._id) {
        setEditingId('')
        setForm(emptyForm)
      }

      await loadDashboardData()
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to remove this product right now.',
      )
    } finally {
      setSaving(false)
    }
  }

  const filteredProducts = products.filter((product) => {
    const searchTarget =
      `${product.name} ${product.collection} ${product.slug}`.toLowerCase()

    return searchTarget.includes(deferredSearch.trim().toLowerCase())
  })

  return (
    <div className="page admin-layout">
      <section className="admin-header">
        <SectionHeading
          eyebrow="Owner admin"
          title="Manage your jewelry catalog from one place."
          description="Add, update, and remove products from the live catalog. This admin studio only opens for the owner account."
        />

        <div className="admin-meta-grid">
          <div>
            <span>Owner login</span>
            <strong>{OWNER_EMAIL}</strong>
          </div>
          <div>
            <span>Catalog size</span>
            <strong>{overview.counts.products} products</strong>
          </div>
          <div>
            <span>Orders tracked</span>
            <strong>{overview.counts.orders}</strong>
          </div>
          <div>
            <span>Data source</span>
            <strong>{overview.source}</strong>
          </div>
        </div>

        {overview.source === 'demo' ? (
          <div className="notice-banner">
            Demo mode is active. Admin changes work now, but for permanent live
            catalog updates you should connect MongoDB Atlas.
          </div>
        ) : null}

        {message ? <div className="success-banner">{message}</div> : null}
        {error ? <div className="notice-banner">{error}</div> : null}
      </section>

      <div className="admin-grid">
        <section className="admin-panel">
          <div className="admin-panel__header">
            <div>
              <p className="eyebrow">{editingId ? 'Edit product' : 'Add product'}</p>
              <h2>{editingId ? 'Update this piece' : 'Create a new catalog item'}</h2>
            </div>

            {editingId ? (
              <button
                type="button"
                className="button button--ghost"
                onClick={() => {
                  setEditingId('')
                  setForm(emptyForm)
                  setMessage('')
                }}
              >
                New draft
              </button>
            ) : null}
          </div>

          <form className="admin-form" onSubmit={handleSubmit}>
            <label>
              <span>Name</span>
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>

            <div className="admin-form__split">
              <label>
                <span>Slug</span>
                <input
                  name="slug"
                  value={form.slug}
                  onChange={handleChange}
                  placeholder="auto-generated if left blank"
                />
              </label>

              <label>
                <span>Collection</span>
                <select name="collection" value={form.collection} onChange={handleChange}>
                  {collectionOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              <span>Category slug</span>
              <input
                name="categorySlug"
                value={form.categorySlug}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              <span>Short description</span>
              <textarea
                name="shortDescription"
                value={form.shortDescription}
                onChange={handleChange}
                rows="3"
                required
              />
            </label>

            <label>
              <span>Full description</span>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="5"
                required
              />
            </label>

            <label>
              <span>Material</span>
              <input name="material" value={form.material} onChange={handleChange} required />
            </label>

            <div className="admin-form__grid">
              <label>
                <span>Price</span>
                <input name="price" type="number" value={form.price} onChange={handleChange} required />
              </label>
              <label>
                <span>Old price</span>
                <input name="oldPrice" type="number" value={form.oldPrice} onChange={handleChange} />
              </label>
              <label>
                <span>Inventory</span>
                <input name="inventory" type="number" value={form.inventory} onChange={handleChange} required />
              </label>
              <label>
                <span>Rating</span>
                <input name="rating" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={handleChange} />
              </label>
              <label>
                <span>Reviews</span>
                <input name="reviewsCount" type="number" value={form.reviewsCount} onChange={handleChange} />
              </label>
            </div>

            <label>
              <span>Image URLs</span>
              <textarea
                name="images"
                value={form.images}
                onChange={handleChange}
                rows="3"
                placeholder="/products/aurora-cascade.jpg, https://..."
              />
            </label>

            <div className="admin-form__split">
              <label>
                <span>Features</span>
                <textarea
                  name="features"
                  value={form.features}
                  onChange={handleChange}
                  rows="5"
                />
              </label>
              <label>
                <span>Details</span>
                <textarea
                  name="details"
                  value={form.details}
                  onChange={handleChange}
                  rows="5"
                />
              </label>
            </div>

            <label className="admin-checkbox">
              <input
                name="featured"
                type="checkbox"
                checked={form.featured}
                onChange={handleChange}
              />
              <span>Show as featured product</span>
            </label>

            <button className="button" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update product' : 'Add product'}
            </button>
          </form>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__header">
            <div>
              <p className="eyebrow">Catalog list</p>
              <h2>Current products</h2>
            </div>

            <label className="admin-search">
              <span>Search</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name or collection"
              />
            </label>
          </div>

          {loading ? (
            <div className="empty-panel empty-panel--compact">Loading admin products...</div>
          ) : (
            <div className="admin-product-list">
              {filteredProducts.map((product) => (
                <article key={product._id || product.slug} className="admin-product-card">
                  <img src={product.images?.[0]} alt={product.name} />

                  <div className="admin-product-card__content">
                    <div>
                      <span className="cart-card__tag">{product.collection}</span>
                      <h3>{product.name}</h3>
                      <p>{product.shortDescription}</p>
                    </div>

                    <div className="admin-product-card__meta">
                      <strong>{formatCurrency(product.price)}</strong>
                      <span>{product.inventory} in stock</span>
                    </div>

                    <div className="admin-product-card__actions">
                      <button
                        type="button"
                        className="button button--ghost"
                        onClick={() => {
                          setEditingId(product._id)
                          setForm(createFormFromProduct(product))
                          window.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="button admin-delete"
                        disabled={saving}
                        onClick={() => handleDelete(product)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Admin
