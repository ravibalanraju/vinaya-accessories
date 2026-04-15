const mongoose = require('mongoose')
const Category = require('../models/Category')
const Order = require('../models/Order')
const Product = require('../models/Product')
const User = require('../models/User')
const {
  demoCategories,
  demoOrders,
  demoProducts,
  demoUsers,
} = require('../data/demoStore')

function normalizeDemoProduct(product) {
  const category =
    demoCategories.find((item) => item.slug === product.category) || {
      name: product.collection,
      slug: product.collection.toLowerCase(),
    }

  return {
    ...product,
    category,
  }
}

function buildSlug(value = '') {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function buildProductPayload(body) {
  const collection = body.collection?.trim() || 'Necklaces'
  const categorySlug =
    body.categorySlug?.trim().toLowerCase() || collection.toLowerCase()

  return {
    name: body.name?.trim() || 'New Vinaya Piece',
    slug: body.slug?.trim() || buildSlug(body.name || 'new-vinaya-piece'),
    collection,
    categorySlug,
    shortDescription: body.shortDescription || '',
    description: body.description || '',
    material: body.material || '',
    price: Number(body.price) || 0,
    oldPrice: Number(body.oldPrice) || 0,
    images: body.images?.length ? body.images : ['/products/aurora-cascade.svg'],
    featured: Boolean(body.featured),
    inventory: Number(body.inventory) || 0,
    rating: Number(body.rating) || 5,
    reviewsCount: Number(body.reviewsCount) || 0,
    features: Array.isArray(body.features) ? body.features : [],
    details: Array.isArray(body.details) ? body.details : [],
  }
}

async function getAdminOverview(req, res) {
  let counts = {
    products: demoProducts.length,
    orders: demoOrders.length,
    users: demoUsers.length,
  }
  let source = 'demo'

  if (mongoose.connection.readyState === 1) {
    const [products, orders, users] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments(),
    ])

    if (products || orders || users) {
      counts = { products, orders, users }
      source = 'database'
    }
  }

  res.json({ counts, source })
}

async function createProduct(req, res) {
  const payload = buildProductPayload(req.body)

  if (mongoose.connection.readyState === 1) {
    const category = await Category.findOne({ slug: payload.categorySlug })

    const product = await Product.create({
      name: payload.name,
      slug: payload.slug,
      collection: payload.collection,
      category: category?._id,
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

    const savedProduct = await Product.findById(product._id).populate('category', 'name slug')

    res.status(201).json({
      product: savedProduct.toObject(),
      source: 'database',
    })

    return
  }

  const demoProduct = {
    _id: `demo-product-${Date.now()}`,
    ...payload,
    category: payload.categorySlug,
  }

  demoProducts.unshift(demoProduct)

  res.status(201).json({
    product: normalizeDemoProduct(demoProduct),
    source: 'demo',
  })
}

async function updateProduct(req, res) {
  const payload = buildProductPayload(req.body)
  const { id } = req.params

  if (mongoose.connection.readyState === 1) {
    const product = mongoose.isValidObjectId(id)
      ? await Product.findById(id)
      : await Product.findOne({ slug: id })

    if (!product) {
      res.status(404)
      throw new Error('Product not found.')
    }

    const category = await Category.findOne({ slug: payload.categorySlug })

    Object.assign(product, {
      name: payload.name,
      slug: payload.slug,
      collection: payload.collection,
      category: category?._id,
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

    const savedProduct = await Product.findById(product._id).populate('category', 'name slug')

    res.json({
      product: savedProduct.toObject(),
      source: 'database',
    })

    return
  }

  const productIndex = demoProducts.findIndex((item) => item._id === id || item.slug === id)

  if (productIndex === -1) {
    res.status(404)
    throw new Error('Product not found.')
  }

  demoProducts[productIndex] = {
    ...demoProducts[productIndex],
    ...payload,
    category: payload.categorySlug,
  }

  res.json({
    product: normalizeDemoProduct(demoProducts[productIndex]),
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

module.exports = {
  getAdminOverview,
  createProduct,
  updateProduct,
  deleteProduct,
}
