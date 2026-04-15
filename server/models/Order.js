const mongoose = require('mongoose')

const orderItemSchema = new mongoose.Schema(
  {
    productId: String,
    slug: String,
    name: String,
    price: Number,
    image: String,
    quantity: Number,
  },
  { _id: false },
)

const shippingAddressSchema = new mongoose.Schema(
  {
    line1: String,
    city: String,
    note: String,
  },
  { _id: false },
)

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    customerReference: {
      type: String,
    },
    customerName: {
      type: String,
    },
    customerEmail: {
      type: String,
    },
    reference: {
      type: String,
      required: true,
    },
    items: {
      type: [orderItemSchema],
      default: [],
    },
    shippingAddress: shippingAddressSchema,
    subtotal: {
      type: Number,
      default: 0,
    },
    shipping: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      default: 'Processing',
    },
  },
  { timestamps: true },
)

module.exports = mongoose.models.Order || mongoose.model('Order', orderSchema)
