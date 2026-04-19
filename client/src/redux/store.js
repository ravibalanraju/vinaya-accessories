import { configureStore } from '@reduxjs/toolkit'
import cartReducer from './slices/cartSlice.js'
import productReducer from './slices/productSlice.js'
import storefrontReducer from './slices/storefrontSlice.js'
import userReducer from './slices/userSlice.js'

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    products: productReducer,
    storefront: storefrontReducer,
    user: userReducer,
  },
})
