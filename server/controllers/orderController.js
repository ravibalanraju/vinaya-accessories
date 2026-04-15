const mongoose = require('mongoose')
const Order = require('../models/Order')
const { demoOrders } = require('../data/demoStore')

function normalizeItems(items = []) {
  return items
    .map((item) => ({
      productId: item.productId || item._id || item.slug,
      slug: item.slug || item.productId || item._id,
      name: item.name,
      price: Number(item.price) || 0,
      image: item.image || item.images?.[0] || '',
      quantity: Number(item.quantity) || 1,
    }))
    .filter((item) => item.productId && item.name)
}

function createReference() {
  return `VIN-${Date.now().toString().slice(-6)}`
}

async function createOrder(req, res) {
  const items = normalizeItems(req.body.items)

  if (!items.length) {
    res.status(400)
    throw new Error('At least one cart item is required to place an order.')
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = Number(req.body.shipping) || 0
  const total = Number(req.body.total) || subtotal + shipping
  const reference = createReference()

  if (
    mongoose.connection.readyState === 1 &&
    req.user.source !== 'demo' &&
    mongoose.isValidObjectId(req.user._id)
  ) {
    const order = await Order.create({
      user: req.user._id,
      customerReference: req.user._id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      reference,
      items,
      shippingAddress: req.body.shippingAddress || {},
      subtotal,
      shipping,
      total,
      status: 'Processing',
    })

    res.status(201).json({
      order: order.toObject(),
      source: 'database',
    })

    return
  }

  const timestamp = new Date().toISOString()
  const order = {
    _id: `demo-order-${Date.now()}`,
    customerReference: req.user._id,
    customerName: req.user.name,
    customerEmail: req.user.email,
    reference,
    items,
    shippingAddress: req.body.shippingAddress || {},
    subtotal,
    shipping,
    total,
    status: 'Processing',
    createdAt: timestamp,
    updatedAt: timestamp,
  }

  demoOrders.unshift(order)

  res.status(201).json({
    order,
    source: 'demo',
  })
}

async function getMyOrders(req, res) {
  let orders = []
  let source = 'demo'

  if (
    mongoose.connection.readyState === 1 &&
    req.user.source !== 'demo' &&
    mongoose.isValidObjectId(req.user._id)
  ) {
    const dbOrders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 })

    if (dbOrders.length) {
      orders = dbOrders.map((order) => order.toObject())
      source = 'database'
    }
  }

  if (!orders.length) {
    orders = demoOrders
      .filter(
        (order) =>
          order.customerReference === req.user._id || order.customerEmail === req.user.email,
      )
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
  }

  res.json({
    orders,
    source,
  })
}

module.exports = {
  createOrder,
  getMyOrders,
}
