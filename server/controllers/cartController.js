const mongoose = require('mongoose')
const User = require('../models/User')
const { demoUsers } = require('../data/demoStore')

function normalizeCart(items = []) {
  return items
    .map((item) => ({
      productId: item.productId || item._id || item.slug,
      slug: item.slug || item.productId || item._id,
      name: item.name,
      price: Number(item.price) || 0,
      image: item.image || item.images?.[0] || '',
      collection: item.collection || '',
      quantity: Math.max(1, Number(item.quantity) || 1),
    }))
    .filter((item) => item.productId && item.name)
}

async function getCart(req, res) {
  if (
    mongoose.connection.readyState === 1 &&
    req.user.source !== 'demo' &&
    mongoose.isValidObjectId(req.user._id)
  ) {
    const user = await User.findById(req.user._id).select('savedCart')

    if (user) {
      res.json({
        items: user.savedCart,
        source: 'database',
      })
      return
    }
  }

  const demoUser = demoUsers.find((item) => item._id === req.user._id)

  if (!demoUser) {
    res.status(404)
    throw new Error('Cart owner not found.')
  }

  res.json({
    items: demoUser.savedCart || [],
    source: 'demo',
  })
}

async function saveCart(req, res) {
  const items = normalizeCart(req.body.items)

  if (
    mongoose.connection.readyState === 1 &&
    req.user.source !== 'demo' &&
    mongoose.isValidObjectId(req.user._id)
  ) {
    const user = await User.findById(req.user._id)

    if (!user) {
      res.status(404)
      throw new Error('User not found.')
    }

    user.savedCart = items
    await user.save()

    res.json({
      items: user.savedCart,
      source: 'database',
    })

    return
  }

  const demoUser = demoUsers.find((item) => item._id === req.user._id)

  if (!demoUser) {
    res.status(404)
    throw new Error('Cart owner not found.')
  }

  demoUser.savedCart = items

  res.json({
    items: demoUser.savedCart,
    source: 'demo',
  })
}

module.exports = {
  getCart,
  saveCart,
}
