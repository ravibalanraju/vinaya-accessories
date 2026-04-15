const mongoose = require('mongoose')
const Product = require('../models/Product')
const { demoCategories, demoProducts } = require('../data/demoStore')

function normalizeProduct(product) {
  const sourceProduct = product.toObject ? product.toObject() : { ...product }
  const category =
    typeof sourceProduct.category === 'string'
      ? demoCategories.find((item) => item.slug === sourceProduct.category) || {
          name: sourceProduct.collection,
          slug: sourceProduct.category,
        }
      : sourceProduct.category

  return {
    ...sourceProduct,
    category,
  }
}

function filterProducts(products, query) {
  const search = query.search?.trim().toLowerCase() || ''
  const collection = query.collection?.trim()
  const featuredOnly = query.featured === 'true'

  return products
    .filter((product) => {
      const matchesCollection =
        !collection || collection === 'All' || product.collection === collection
      const matchesFeatured = !featuredOnly || product.featured
      const searchTarget =
        `${product.name} ${product.collection} ${product.shortDescription}`.toLowerCase()
      const matchesSearch = !search || searchTarget.includes(search)

      return matchesCollection && matchesFeatured && matchesSearch
    })
    .map(normalizeProduct)
}

async function getProducts(req, res) {
  let products = []
  let source = 'demo'

  if (mongoose.connection.readyState === 1) {
    const filters = {}

    if (req.query.collection && req.query.collection !== 'All') {
      filters.collection = req.query.collection
    }

    if (req.query.featured === 'true') {
      filters.featured = true
    }

    if (req.query.search) {
      filters.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { collection: { $regex: req.query.search, $options: 'i' } },
        { shortDescription: { $regex: req.query.search, $options: 'i' } },
      ]
    }

    const dbProducts = await Product.find(filters)
      .populate('category', 'name slug')
      .sort({ featured: -1, createdAt: -1 })

    if (dbProducts.length) {
      products = dbProducts.map(normalizeProduct)
      source = 'database'
    }
  }

  if (!products.length) {
    products = filterProducts(demoProducts, req.query)
  }

  const limit = Number(req.query.limit)

  if (limit > 0) {
    products = products.slice(0, limit)
  }

  res.json({
    products,
    count: products.length,
    source,
  })
}

async function getFeaturedProducts(req, res) {
  req.query.featured = 'true'
  await getProducts(req, res)
}

async function getProductById(req, res) {
  const { id } = req.params
  let product = null
  let source = 'demo'

  if (mongoose.connection.readyState === 1) {
    let dbProduct = null

    if (mongoose.isValidObjectId(id)) {
      dbProduct = await Product.findById(id).populate('category', 'name slug')
    }

    if (!dbProduct) {
      dbProduct = await Product.findOne({ slug: id }).populate('category', 'name slug')
    }

    if (dbProduct) {
      product = normalizeProduct(dbProduct)
      source = 'database'
    }
  }

  if (!product) {
    const demoProduct = demoProducts.find((item) => item._id === id || item.slug === id)

    if (demoProduct) {
      product = normalizeProduct(demoProduct)
    }
  }

  if (!product) {
    res.status(404)
    throw new Error('Product not found.')
  }

  res.json({
    product,
    source,
  })
}

module.exports = {
  getProducts,
  getFeaturedProducts,
  getProductById,
}
