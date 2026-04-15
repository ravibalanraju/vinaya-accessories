import { createSlice } from '@reduxjs/toolkit'
import { loadCartState, saveCartState } from '../../utils/storage.js'

function persist(items) {
  saveCartState(items)
}

function createCartItem(product, quantity) {
  return {
    productId: product._id || product.slug,
    slug: product.slug,
    name: product.name,
    price: product.price,
    image: product.images?.[0] || '',
    collection: product.collection,
    quantity,
  }
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadCartState(),
  },
  reducers: {
    addToCart: (state, action) => {
      const { product, quantity = 1 } = action.payload
      const productId = product._id || product.slug
      const existingItem = state.items.find((item) => item.productId === productId)

      if (existingItem) {
        existingItem.quantity = Math.min(
          existingItem.quantity + quantity,
          product.inventory || 10,
        )
      } else {
        state.items.push(createCartItem(product, quantity))
      }

      persist(state.items)
    },
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload
      const existingItem = state.items.find((item) => item.productId === productId)

      if (existingItem) {
        existingItem.quantity = Math.max(1, quantity)
      }

      persist(state.items)
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => item.productId !== action.payload)
      persist(state.items)
    },
    clearCart: (state) => {
      state.items = []
      persist(state.items)
    },
  },
})

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions

export default cartSlice.reducer
