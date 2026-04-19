const mongoose = require('mongoose')
const Category = require('../models/Category')
const Order = require('../models/Order')
const Product = require('../models/Product')
const StoreSettings = require('../models/StoreSettings')
const User = require('../models/User')
const {
  demoCategories,
  demoOrders,
  demoProducts,
  demoStorefrontSettings,
  demoUsers,
} = require('../data/demoStore')
const {
  buildStorefrontPayload,
  getActiveStorefrontSettings,
} = require('../utils/storefrontSettings')

const ORDER_STATUSES = [
  'Processing',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
]

function stripDocument(value) {
  return value?.toObject ? value.toObject() : { ...value }
}

function buildSlug(value = '') {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function normalizeCategory(category) {
  const source = stripDocument(category)

  return {
    ...source,
    name: source.name?.trim() || 'Collection',
    slug: source.slug?.trim().toLowerCase() || buildSlug(source.name || 'collection'),
    description: source.description || '',
  }
}

function fallbackCategoryFromCollection(collection = 'Necklaces') {
  return normalizeCategory({
    _id: `fallback-${buildSlug(collection) || 'collection'}`,
    name: collection,
    slug: buildSlug(collection) || 'collection',
    description: '',
  })
}

function normalizeProduct(product, categories = demoCategories) {
  const sourceProduct = stripDocument(product)
  let category = sourceProduct.category

  if (typeof category === 'string') {
    category =
      categories.find((item) => normalizeCategory(item).slug === category) ||
      fallbackCategoryFromCollection(sourceProduct.collection)
  }

  if (!category?.slug && sourceProduct.collection) {
    category =
      categories.find(
        (item) =>
          normalizeCategory(item).name === sourceProduct.collection ||
          normalizeCategory(item).slug === buildSlug(sourceProduct.collection),
      ) || fallbackCategoryFromCollection(sourceProduct.collection)
  }

  return {
    ...sourceProduct,
    category: normalizeCategory(category || fallbackCategoryFromCollection()),
    images: Array.isArray(sourceProduct.images) ? sourceProduct.images : [],
    price: Number(sourceProduct.price) || 0,
    oldPrice: Number(sourceProduct.oldPrice) || 0,
    inventory: Number(sourceProduct.inventory) || 0,
    rating: Number(sourceProduct.rating) || 0,
    reviewsCount: Number(sourceProduct.reviewsCount) || 0,
    features: Array.isArray(sourceProduct.features) ? sourceProduct.features : [],
    details: Array.isArray(sourceProduct.details) ? sourceProduct.details : [],
  }
}

function normalizeOrder(order) {
  const sourceOrder = stripDocument(order)

  return {
    ...sourceOrder,
    items: Array.isArray(sourceOrder.items) ? sourceOrder.items : [],
    shippingAddress: sourceOrder.shippingAddress || {},
    subtotal: Number(sourceOrder.subtotal) || 0,
    shipping: Number(sourceOrder.shipping) || 0,
    total: Number(sourceOrder.total) || 0,
    status: ORDER_STATUSES.includes(sourceOrder.status)
      ? sourceOrder.status
      : 'Processing',
  }
}

function normalizeUser(user) {
  const sourceUser = stripDocument(user)
  const { password, ...safeUser } = sourceUser

  return {
    ...safeUser,
    source: safeUser.source || 'database',
  }
}

function buildCategoryPayload(body = {}) {
  const name = body.name?.trim() || 'New Collection'

  return {
    name,
    slug: body.slug?.trim().toLowerCase() || buildSlug(name),
    description: body.description?.trim() || '',
  }
}

function buildProductPayload(body = {}, categories = []) {
  const requestedCategorySlug =
    body.categorySlug?.trim().toLowerCase() || buildSlug(body.collection || 'necklaces')
  const matchedCategory = categories.find(
    (category) => normalizeCategory(category).slug === requestedCategorySlug,
  )
  const collection = body.collection?.trim() || matchedCategory?.name || 'Necklaces'

  return {
    name: body.name?.trim() || 'New Vinaya Piece',
    slug: body.slug?.trim() || buildSlug(body.name || 'new-vinaya-piece'),
    collection,
    categorySlug: requestedCategorySlug || buildSlug(collection),
    shortDescription: body.shortDescription || '',
    description: body.description || '',
    material: body.material || '',
    price: Number(body.price) || 0,
    oldPrice: Number(body.oldPrice) || 0,
    images: body.images?.length ? body.images : ['/products/aurora-cascade.jpg'],
    featured: Boolean(body.featured),
    inventory: Number(body.inventory) || 0,
    rating: Number(body.rating) || 5,
    reviewsCount: Number(body.reviewsCount) || 0,
    features: Array.isArray(body.features) ? body.features : [],
    details: Array.isArray(body.details) ? body.details : [],
  }
}

async function fetchCategories() {
  if (mongoose.connection.readyState === 1) {
    const categories = await Category.find().sort({ name: 1 })

    if (categories.length) {
      return {
        items: categories.map(normalizeCategory),
        source: 'database',
      }
    }
  }

  return {
    items: demoCategories.map(normalizeCategory),
    source: 'demo',
  }
}

async function fetchProducts(categories) {
  if (mongoose.connection.readyState === 1) {
    const products = await Product.find()
      .populate('category', 'name slug description')
      .sort({ featured: -1, createdAt: -1 })

    if (products.length) {
      return {
        items: products.map((product) => normalizeProduct(product, categories)),
        source: 'database',
      }
    }
  }

  return {
    items: demoProducts.map((product) => normalizeProduct(product, categories)),
    source: 'demo',
  }
}

async function fetchOrders() {
  if (mongoose.connection.readyState === 1) {
    const orders = await Order.find().sort({ createdAt: -1 })

    if (orders.length) {
      return {
        items: orders.map(normalizeOrder),
        source: 'database',
      }
    }
  }

  return {
    items: [...demoOrders]
      .map(normalizeOrder)
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt)),
    source: 'demo',
  }
}

async function fetchUsers() {
  if (mongoose.connection.readyState === 1) {
    const users = await User.find().select('-password').sort({ createdAt: -1 })

    if (users.length) {
      return {
        items: users.map(normalizeUser),
        source: 'database',
      }
    }
  }

  return {
    items: demoUsers.map(normalizeUser),
    source: 'demo',
  }
}

function summarizeCustomers(users, orders) {
  return users
    .filter((user) => !user.isAdmin)
    .map((user) => {
      const customerOrders = orders.filter(
        (order) =>
          order.customerReference === user._id || order.customerEmail === user.email,
      )
      const totalSpent = customerOrders.reduce(
        (sum, order) => sum + Number(order.total || 0),
        0,
      )
      const lastOrder = customerOrders[0]

      return {
        ...user,
        ordersCount: customerOrders.length,
        totalSpent,
        lastOrderAt: lastOrder?.createdAt || '',
      }
    })
    .sort((left, right) => right.totalSpent - left.totalSpent)
}

function buildOverview(products, categories, orders, customers, source) {
  const revenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0)
  const lowStockProducts = products.filter((product) => Number(product.inventory) <= 5)
  const pendingOrders = orders.filter(
    (order) => !['Delivered', 'Cancelled'].includes(order.status),
  )

  return {
    counts: {
      products: products.length,
      categories: categories.length,
      orders: orders.length,
      users: customers.length,
    },
    revenue,
    lowStockCount: lowStockProducts.length,
    featuredProducts: products.filter((product) => product.featured).length,
    pendingOrders: pendingOrders.length,
    source,
  }
}

async function buildAdminDashboardPayload() {
  const categoryResult = await fetchCategories()
  const [productResult, orderResult, userResult, storefrontResult] = await Promise.all([
    fetchProducts(categoryResult.items),
    fetchOrders(),
    fetchUsers(),
    getActiveStorefrontSettings(),
  ])

  const categoriesWithCounts = categoryResult.items.map((category) => ({
    ...category,
    productCount: productResult.items.filter(
      (product) => product.category?.slug === category.slug,
    ).length,
  }))
  const customers = summarizeCustomers(userResult.items, orderResult.items)
  const source =
    productResult.source === 'database' ||
    orderResult.source === 'database' ||
    userResult.source === 'database' ||
    categoryResult.source === 'database' ||
    storefrontResult.source === 'database'
      ? 'database'
      : 'demo'

  return {
    overview: buildOverview(
      productResult.items,
      categoriesWithCounts,
      orderResult.items,
      customers,
      source,
    ),
    products: productResult.items,
    categories: categoriesWithCounts,
    orders: orderResult.items,
    customers,
    settings: storefrontResult.settings,
    lowStockProducts: productResult.items.filter(
      (product) => Number(product.inventory) <= 5,
    ),
    recentOrders: orderResult.items.slice(0, 5),
    source,
  }
}

async function ensureDatabaseCategory(categorySlug, collection) {
  let category = await Category.findOne({ slug: categorySlug })

  if (!category) {
    category = await Category.create({
      name: collection,
      slug: categorySlug,
      description: `${collection} collection`,
    })
  }

  return category
}

function ensureDemoCategory(categorySlug, collection) {
  let category = demoCategories.find((item) => item.slug === categorySlug)

  if (!category) {
    category = {
      _id: `cat-${categorySlug}`,
      name: collection,
      slug: categorySlug,
      description: `${collection} collection`,
    }
    demoCategories.push(category)
  }

  return category
}

async function getAdminDashboard(req, res) {
  const dashboard = await buildAdminDashboardPayload()
  res.json(dashboard)
}

async function getAdminOverview(req, res) {
  const dashboard = await buildAdminDashboardPayload()
  res.json(dashboard.overview)
}

async function createProduct(req, res) {
  const categories = (await fetchCategories()).items
  const payload = buildProductPayload(req.body, categories)

  if (mongoose.connection.readyState === 1) {
    const existingProduct = await Product.findOne({ slug: payload.slug })

    if (existingProduct) {
      res.status(400)
      throw new Error('A product with that slug already exists.')
    }

    const category = await ensureDatabaseCategory(payload.categorySlug, payload.collection)
    const product = await Product.create({
      name: payload.name,
      slug: payload.slug,
      collection: payload.collection,
      category: category._id,
      shortDescription: payload.shortDescription,
      description: payload.description,
      material: payload.material,
      price: payload.price,
      oldPrice: payload.oldPrice,
      images: payload.images,
      featured: payload.featured,
      inventory: payload.inventory,
      rating: payload.rating,
      reviewsCount: payload.reviewsCount,
      features: payload.features,
      details: payload.details,
    })

    const savedProduct = await Product.findById(product._id).populate(
      'category',
      'name slug description',
    )

    res.status(201).json({
      product: normalizeProduct(savedProduct, [category]),
      source: 'database',
    })

    return
  }

  const existingProduct = demoProducts.find((item) => item.slug === payload.slug)

  if (existingProduct) {
    res.status(400)
    throw new Error('A product with that slug already exists.')
  }

  ensureDemoCategory(payload.categorySlug, payload.collection)

  const demoProduct = {
    _id: `demo-product-${Date.now()}`,
    ...payload,
    category: payload.categorySlug,
  }

  demoProducts.unshift(demoProduct)

  res.status(201).json({
    product: normalizeProduct(demoProduct, demoCategories),
    source: 'demo',
  })
}

async function updateProduct(req, res) {
  const categories = (await fetchCategories()).items
  const payload = buildProductPayload(req.body, categories)
  const { id } = req.params

  if (mongoose.connection.readyState === 1) {
    const product = mongoose.isValidObjectId(id)
      ? await Product.findById(id)
      : await Product.findOne({ slug: id })

    if (!product) {
      res.status(404)
      throw new Error('Product not found.')
    }

    const slugOwner = await Product.findOne({ slug: payload.slug })

    if (slugOwner && slugOwner._id.toString() !== product._id.toString()) {
      res.status(400)
      throw new Error('A product with that slug already exists.')
    }

    const category = await ensureDatabaseCategory(payload.categorySlug, payload.collection)

    Object.assign(product, {
      name: payload.name,
      slug: payload.slug,
      collection: payload.collection,
      category: category._id,
      shortDescription: payload.shortDescription,
      description: payload.description,
      material: payload.material,
      price: payload.price,
      oldPrice: payload.oldPrice,
      images: payload.images,
      featured: payload.featured,
      inventory: payload.inventory,
      rating: payload.rating,
      reviewsCount: payload.reviewsCount,
      features: payload.features,
      details: payload.details,
    })

    await product.save()

    const savedProduct = await Product.findById(product._id).populate(
      'category',
      'name slug description',
    )

    res.json({
      product: normalizeProduct(savedProduct, [category]),
      source: 'database',
    })

    return
  }

  const productIndex = demoProducts.findIndex((item) => item._id === id || item.slug === id)

  if (productIndex === -1) {
    res.status(404)
    throw new Error('Product not found.')
  }

  const slugOwner = demoProducts.find(
    (item, index) => item.slug === payload.slug && index !== productIndex,
  )

  if (slugOwner) {
    res.status(400)
    throw new Error('A product with that slug already exists.')
  }

  ensureDemoCategory(payload.categorySlug, payload.collection)

  demoProducts[productIndex] = {
    ...demoProducts[productIndex],
    ...payload,
    category: payload.categorySlug,
  }

  res.json({
    product: normalizeProduct(demoProducts[productIndex], demoCategories),
    source: 'demo',
  })
}

async function deleteProduct(req, res) {
  const { id } = req.params

  if (mongoose.connection.readyState === 1) {
    const product = mongoose.isValidObjectId(id)
      ? await Product.findById(id)
      : await Product.findOne({ slug: id })

    if (!product) {
      res.status(404)
      throw new Error('Product not found.')
    }

    await product.deleteOne()

    res.json({
      message: 'Product deleted successfully.',
      source: 'database',
    })

    return
  }

  const productIndex = demoProducts.findIndex((item) => item._id === id || item.slug === id)

  if (productIndex === -1) {
    res.status(404)
    throw new Error('Product not found.')
  }

  demoProducts.splice(productIndex, 1)

  res.json({
    message: 'Product deleted successfully.',
    source: 'demo',
  })
}

async function createCategory(req, res) {
  const payload = buildCategoryPayload(req.body)

  if (mongoose.connection.readyState === 1) {
    const existingCategory = await Category.findOne({ slug: payload.slug })

    if (existingCategory) {
      res.status(400)
      throw new Error('A category with that slug already exists.')
    }

    const category = await Category.create(payload)

    res.status(201).json({
      category: normalizeCategory(category),
      source: 'database',
    })

    return
  }

  const existingCategory = demoCategories.find((item) => item.slug === payload.slug)

  if (existingCategory) {
    res.status(400)
    throw new Error('A category with that slug already exists.')
  }

  const category = {
    _id: `cat-${payload.slug}`,
    ...payload,
  }
  demoCategories.push(category)

  res.status(201).json({
    category: normalizeCategory(category),
    source: 'demo',
  })
}

async function updateCategory(req, res) {
  const payload = buildCategoryPayload(req.body)
  const { id } = req.params

  if (mongoose.connection.readyState === 1) {
    const category = mongoose.isValidObjectId(id)
      ? await Category.findById(id)
      : await Category.findOne({ slug: id })

    if (!category) {
      res.status(404)
      throw new Error('Category not found.')
    }

    const slugOwner = await Category.findOne({ slug: payload.slug })

    if (slugOwner && slugOwner._id.toString() !== category._id.toString()) {
      res.status(400)
      throw new Error('A category with that slug already exists.')
    }

    Object.assign(category, payload)
    await category.save()
    await Product.updateMany({ category: category._id }, { collection: payload.name })

    res.json({
      category: normalizeCategory(category),
      source: 'database',
    })

    return
  }

  const categoryIndex = demoCategories.findIndex((item) => item._id === id || item.slug === id)

  if (categoryIndex === -1) {
    res.status(404)
    throw new Error('Category not found.')
  }

  const slugOwner = demoCategories.find(
    (item, index) => item.slug === payload.slug && index !== categoryIndex,
  )

  if (slugOwner) {
    res.status(400)
    throw new Error('A category with that slug already exists.')
  }

  const previousCategory = demoCategories[categoryIndex]
  demoCategories[categoryIndex] = {
    ...previousCategory,
    ...payload,
  }

  demoProducts.forEach((product) => {
    if (product.category === previousCategory.slug) {
      product.category = payload.slug
      product.collection = payload.name
    }
  })

  res.json({
    category: normalizeCategory(demoCategories[categoryIndex]),
    source: 'demo',
  })
}

async function deleteCategory(req, res) {
  const { id } = req.params

  if (mongoose.connection.readyState === 1) {
    const category = mongoose.isValidObjectId(id)
      ? await Category.findById(id)
      : await Category.findOne({ slug: id })

    if (!category) {
      res.status(404)
      throw new Error('Category not found.')
    }

    const assignedProducts = await Product.countDocuments({ category: category._id })

    if (assignedProducts > 0) {
      res.status(400)
      throw new Error('Remove or reassign the products in this category first.')
    }

    await category.deleteOne()

    res.json({
      message: 'Category deleted successfully.',
      source: 'database',
    })

    return
  }

  const categoryIndex = demoCategories.findIndex((item) => item._id === id || item.slug === id)

  if (categoryIndex === -1) {
    res.status(404)
    throw new Error('Category not found.')
  }

  const category = demoCategories[categoryIndex]
  const assignedProducts = demoProducts.some((product) => product.category === category.slug)

  if (assignedProducts) {
    res.status(400)
    throw new Error('Remove or reassign the products in this category first.')
  }

  demoCategories.splice(categoryIndex, 1)

  res.json({
    message: 'Category deleted successfully.',
    source: 'demo',
  })
}

async function updateOrderStatus(req, res) {
  const status = req.body.status?.trim()

  if (!ORDER_STATUSES.includes(status)) {
    res.status(400)
    throw new Error('Choose a valid order status.')
  }

  const { id } = req.params

  if (mongoose.connection.readyState === 1) {
    const order = mongoose.isValidObjectId(id)
      ? await Order.findById(id)
      : await Order.findOne({ reference: id })

    if (!order) {
      res.status(404)
      throw new Error('Order not found.')
    }

    order.status = status
    await order.save()

    res.json({
      order: normalizeOrder(order),
      source: 'database',
    })

    return
  }

  const orderIndex = demoOrders.findIndex((item) => item._id === id || item.reference === id)

  if (orderIndex === -1) {
    res.status(404)
    throw new Error('Order not found.')
  }

  demoOrders[orderIndex] = {
    ...demoOrders[orderIndex],
    status,
    updatedAt: new Date().toISOString(),
  }

  res.json({
    order: normalizeOrder(demoOrders[orderIndex]),
    source: 'demo',
  })
}

async function updateStorefrontSettings(req, res) {
  const payload = buildStorefrontPayload(req.body)

  if (mongoose.connection.readyState === 1) {
    const settings = await StoreSettings.findOneAndUpdate(
      { key: 'primary' },
      payload,
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    )

    res.json({
      settings: buildStorefrontPayload(settings),
      source: 'database',
    })

    return
  }

  Object.assign(demoStorefrontSettings, payload)

  res.json({
    settings: buildStorefrontPayload(demoStorefrontSettings),
    source: 'demo',
  })
}

module.exports = {
  ORDER_STATUSES,
  getAdminDashboard,
  getAdminOverview,
  createProduct,
  updateProduct,
  deleteProduct,
  createCategory,
  updateCategory,
  deleteCategory,
  updateOrderStatus,
  updateStorefrontSettings,
}
