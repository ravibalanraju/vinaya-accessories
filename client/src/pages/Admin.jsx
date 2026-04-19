import { useDeferredValue, useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import AdminCategoriesTab from '../components/admin/AdminCategoriesTab.jsx'
import AdminCustomersTab from '../components/admin/AdminCustomersTab.jsx'
import AdminOrdersTab from '../components/admin/AdminOrdersTab.jsx'
import AdminOverviewTab from '../components/admin/AdminOverviewTab.jsx'
import AdminProductsTab from '../components/admin/AdminProductsTab.jsx'
import AdminStorefrontTab from '../components/admin/AdminStorefrontTab.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import storefrontDefaults from '../data/storefrontSettings.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { fetchProducts } from '../redux/slices/productSlice.js'
import { hydrateStorefrontSettings } from '../redux/slices/storefrontSlice.js'
import api from '../utils/api.js'
import { OWNER_EMAIL } from '../utils/owner.js'
import {
  adminTabs,
  createCategoryFormFromCategory,
  createProductFormFromProduct,
  createSettingsFormFromSettings,
  emptyCategoryForm,
  emptyProductForm,
  textToList,
} from '../utils/adminForms.js'

async function requestAdminDashboard() {
  const { data } = await api.get('/admin/dashboard')
  return data
}

function Admin() {
  const dispatch = useDispatch()
  const [overview, setOverview] = useState({
    counts: { products: 0, categories: 0, orders: 0, users: 0 },
    revenue: 0,
    lowStockCount: 0,
    featuredProducts: 0,
    pendingOrders: 0,
    source: 'demo',
  })
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [lowStockProducts, setLowStockProducts] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [savingContext, setSavingContext] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [activeTab, setActiveTab] = useState('overview')
  const [editingProductId, setEditingProductId] = useState('')
  const [editingCategoryId, setEditingCategoryId] = useState('')
  const [search, setSearch] = useState('')
  const [orderFilter, setOrderFilter] = useState('All')
  const [productForm, setProductForm] = useState(emptyProductForm)
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm)
  const [settingsForm, setSettingsForm] = useState(
    createSettingsFormFromSettings(storefrontDefaults),
  )
  const deferredSearch = useDeferredValue(search)

  useDocumentTitle('Admin')

  async function loadDashboardData() {
    setLoading(true)
    setError('')

    try {
      const dashboard = await requestAdminDashboard()
      setOverview(dashboard.overview)
      setProducts(dashboard.products || [])
      setCategories(dashboard.categories || [])
      setOrders(dashboard.orders || [])
      setCustomers(dashboard.customers || [])
      setLowStockProducts(dashboard.lowStockProducts || [])
      setRecentOrders(dashboard.recentOrders || [])
      setSettingsForm(createSettingsFormFromSettings(dashboard.settings))
      dispatch(hydrateStorefrontSettings(dashboard.settings))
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
          setProducts(dashboard.products || [])
          setCategories(dashboard.categories || [])
          setOrders(dashboard.orders || [])
          setCustomers(dashboard.customers || [])
          setLowStockProducts(dashboard.lowStockProducts || [])
          setRecentOrders(dashboard.recentOrders || [])
          setSettingsForm(createSettingsFormFromSettings(dashboard.settings))
          dispatch(hydrateStorefrontSettings(dashboard.settings))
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
  }, [dispatch])

  function handleProductChange(event) {
    const { name, value, type, checked } = event.target

    setProductForm((current) => {
      const next = {
        ...current,
        [name]: type === 'checkbox' ? checked : value,
      }

      if (name === 'categorySlug') {
        const selectedCategory = categories.find((item) => item.slug === value)

        if (selectedCategory) {
          next.collection = selectedCategory.name
        }
      }

      return next
    })
  }

  function handleCategoryChange(event) {
    const { name, value } = event.target
    setCategoryForm((current) => ({ ...current, [name]: value }))
  }

  function handleSettingsChange(event) {
    const { name, value } = event.target
    setSettingsForm((current) => ({ ...current, [name]: value }))
  }

  function updateCollectionCard(index, field, value) {
    setSettingsForm((current) => ({
      ...current,
      collectionCards: current.collectionCards.map((card, cardIndex) =>
        cardIndex === index ? { ...card, [field]: value } : card,
      ),
    }))
  }

  function updateLookbookShot(index, field, value) {
    setSettingsForm((current) => ({
      ...current,
      lookbookShots: current.lookbookShots.map((shot, shotIndex) =>
        shotIndex === index ? { ...shot, [field]: value } : shot,
      ),
    }))
  }

  async function handleProductSubmit(event) {
    event.preventDefault()
    setSavingContext('product')
    setError('')
    setMessage('')

    const payload = {
      ...productForm,
      images: textToList(productForm.images),
      features: textToList(productForm.features),
      details: textToList(productForm.details),
    }

    try {
      if (editingProductId) {
        await api.put(`/admin/products/${editingProductId}`, payload)
        setMessage('Product updated successfully.')
      } else {
        await api.post('/admin/products', payload)
        setMessage('Product added successfully.')
      }

      setEditingProductId('')
      setProductForm({
        ...emptyProductForm,
        categorySlug: categories[0]?.slug || emptyProductForm.categorySlug,
        collection: categories[0]?.name || emptyProductForm.collection,
      })
      await loadDashboardData()
      dispatch(fetchProducts())
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to save this product right now.',
      )
    } finally {
      setSavingContext('')
    }
  }

  async function handleDeleteProduct(product) {
    const shouldDelete = window.confirm(`Remove "${product.name}" from the catalog?`)

    if (!shouldDelete) {
      return
    }

    setSavingContext(`product-${product._id || product.slug}`)
    setError('')
    setMessage('')

    try {
      await api.delete(`/admin/products/${product._id || product.slug}`)
      setMessage('Product removed successfully.')

      if (editingProductId === product._id || editingProductId === product.slug) {
        setEditingProductId('')
        setProductForm(emptyProductForm)
      }

      await loadDashboardData()
      dispatch(fetchProducts())
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to remove this product right now.',
      )
    } finally {
      setSavingContext('')
    }
  }

  async function handleCategorySubmit(event) {
    event.preventDefault()
    setSavingContext('category')
    setError('')
    setMessage('')

    try {
      if (editingCategoryId) {
        await api.put(`/admin/categories/${editingCategoryId}`, categoryForm)
        setMessage('Category updated successfully.')
      } else {
        await api.post('/admin/categories', categoryForm)
        setMessage('Category added successfully.')
      }

      setEditingCategoryId('')
      setCategoryForm(emptyCategoryForm)
      await loadDashboardData()
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to save this category right now.',
      )
    } finally {
      setSavingContext('')
    }
  }

  async function handleDeleteCategory(category) {
    const shouldDelete = window.confirm(
      `Remove the "${category.name}" category from the store?`,
    )

    if (!shouldDelete) {
      return
    }

    setSavingContext(`category-${category._id || category.slug}`)
    setError('')
    setMessage('')

    try {
      await api.delete(`/admin/categories/${category._id || category.slug}`)
      setMessage('Category removed successfully.')

      if (editingCategoryId === category._id || editingCategoryId === category.slug) {
        setEditingCategoryId('')
        setCategoryForm(emptyCategoryForm)
      }

      await loadDashboardData()
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to remove this category right now.',
      )
    } finally {
      setSavingContext('')
    }
  }

  async function handleOrderStatusUpdate(orderId, status) {
    setSavingContext(`order-${orderId}`)
    setError('')
    setMessage('')

    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status })
      setMessage('Order status updated successfully.')
      await loadDashboardData()
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to update this order right now.',
      )
    } finally {
      setSavingContext('')
    }
  }

  async function handleStorefrontSubmit(event) {
    event.preventDefault()
    setSavingContext('storefront')
    setError('')
    setMessage('')

    const payload = {
      ...settingsForm,
      serviceCards: textToList(settingsForm.serviceCards),
      collectionCards: settingsForm.collectionCards.map((card) => ({
        title: card.title.trim(),
        copy: card.copy.trim(),
      })),
      lookbookShots: settingsForm.lookbookShots.map((shot) => ({
        image: shot.image.trim(),
        title: shot.title.trim(),
        copy: shot.copy.trim(),
      })),
    }

    try {
      const { data } = await api.put('/admin/storefront', payload)
      setMessage('Storefront settings updated successfully.')
      setSettingsForm(createSettingsFormFromSettings(data.settings))
      dispatch(hydrateStorefrontSettings(data.settings))
      await loadDashboardData()
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to save storefront settings right now.',
      )
    } finally {
      setSavingContext('')
    }
  }

  function openEditProduct(product) {
    setActiveTab('products')
    setEditingProductId(product._id || product.slug)
    setProductForm(createProductFormFromProduct(product))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openEditCategory(category) {
    setEditingCategoryId(category._id || category.slug)
    setCategoryForm(createCategoryFormFromCategory(category))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const filteredProducts = products.filter((product) => {
    const searchTarget =
      `${product.name} ${product.collection} ${product.slug}`.toLowerCase()

    return searchTarget.includes(deferredSearch.trim().toLowerCase())
  })

  const visibleOrders =
    orderFilter === 'All'
      ? orders
      : orders.filter((order) => order.status === orderFilter)

  return (
    <div className="page admin-layout">
      <section className="admin-header">
        <SectionHeading
          eyebrow="Owner admin"
          title="Run Vinaya accessories from one dashboard."
          description="This studio now covers the key things you will usually want to manage before going live: products, categories, orders, customers, and storefront content."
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
            <span>Customers</span>
            <strong>{overview.counts.users}</strong>
          </div>
          <div>
            <span>Data source</span>
            <strong>{overview.source}</strong>
          </div>
        </div>

        {overview.source === 'demo' ? (
          <div className="notice-banner">
            Demo mode is active. Admin changes work now, but for permanent live
            updates you should connect MongoDB Atlas before deployment.
          </div>
        ) : null}

        {message ? <div className="success-banner">{message}</div> : null}
        {error ? <div className="notice-banner">{error}</div> : null}
      </section>

      <div className="admin-tabs">
        {adminTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`admin-tab${activeTab === tab.id ? ' admin-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' ? (
        <AdminOverviewTab
          loading={loading}
          overview={overview}
          lowStockProducts={lowStockProducts}
          recentOrders={recentOrders}
        />
      ) : null}

      {activeTab === 'products' ? (
        <AdminProductsTab
          categories={categories}
          editingProductId={editingProductId}
          emptyProductForm={emptyProductForm}
          filteredProducts={filteredProducts}
          handleDeleteProduct={handleDeleteProduct}
          handleProductChange={handleProductChange}
          handleProductSubmit={handleProductSubmit}
          loading={loading}
          openEditProduct={openEditProduct}
          productForm={productForm}
          savingContext={savingContext}
          search={search}
          setEditingProductId={setEditingProductId}
          setProductForm={setProductForm}
          setSearch={setSearch}
        />
      ) : null}

      {activeTab === 'categories' ? (
        <AdminCategoriesTab
          categories={categories}
          categoryForm={categoryForm}
          editingCategoryId={editingCategoryId}
          emptyCategoryForm={emptyCategoryForm}
          handleCategoryChange={handleCategoryChange}
          handleCategorySubmit={handleCategorySubmit}
          handleDeleteCategory={handleDeleteCategory}
          openEditCategory={openEditCategory}
          savingContext={savingContext}
          setCategoryForm={setCategoryForm}
          setEditingCategoryId={setEditingCategoryId}
        />
      ) : null}

      {activeTab === 'orders' ? (
        <AdminOrdersTab
          handleOrderStatusUpdate={handleOrderStatusUpdate}
          loading={loading}
          orderFilter={orderFilter}
          savingContext={savingContext}
          setOrderFilter={setOrderFilter}
          visibleOrders={visibleOrders}
        />
      ) : null}

      {activeTab === 'customers' ? (
        <AdminCustomersTab customers={customers} loading={loading} />
      ) : null}

      {activeTab === 'storefront' ? (
        <AdminStorefrontTab
          handleSettingsChange={handleSettingsChange}
          handleStorefrontSubmit={handleStorefrontSubmit}
          savingContext={savingContext}
          settingsForm={settingsForm}
          updateCollectionCard={updateCollectionCard}
          updateLookbookShot={updateLookbookShot}
        />
      ) : null}
    </div>
  )
}

export default Admin
