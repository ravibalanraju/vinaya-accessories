import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import fallbackProducts from '../../data/fallbackProducts.js'
import api from '../../utils/api.js'

export const fetchProducts = createAsyncThunk('products/fetchProducts', async () => {
  try {
    const { data } = await api.get('/products')

    return {
      items: data.products || [],
      notice:
        data.source === 'demo'
          ? 'You are viewing starter catalog data from the API demo mode.'
          : '',
    }
  } catch {
    return {
      items: fallbackProducts,
      notice: 'You are viewing local starter catalog data while the API is unavailable.',
    }
  }
})

export const fetchProductBySlug = createAsyncThunk(
  'products/fetchProductBySlug',
  async (slug, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/products/${slug}`)

      return {
        product: data.product,
        notice:
          data.source === 'demo'
            ? 'This product is currently being served by the API demo mode.'
            : '',
      }
    } catch {
      const fallback = fallbackProducts.find(
        (item) => item.slug === slug || item._id === slug,
      )

      if (!fallback) {
        return rejectWithValue('We could not find that product.')
      }

      return {
        product: fallback,
        notice: 'This product is currently being served from local starter data.',
      }
    }
  },
)

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    selectedProduct: null,
    status: 'idle',
    detailStatus: 'idle',
    notice: '',
    error: '',
  },
  reducers: {
    clearSelectedProduct: (state) => {
      state.selectedProduct = null
      state.detailStatus = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = ''
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload.items
        state.notice = action.payload.notice
      })
      .addCase(fetchProducts.rejected, (state) => {
        state.status = 'failed'
        state.error = 'Unable to load the collection right now.'
      })
      .addCase(fetchProductBySlug.pending, (state) => {
        state.detailStatus = 'loading'
        state.error = ''
      })
      .addCase(fetchProductBySlug.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded'
        state.selectedProduct = action.payload.product
        state.notice = action.payload.notice
      })
      .addCase(fetchProductBySlug.rejected, (state, action) => {
        state.detailStatus = 'failed'
        state.error = action.payload || 'Unable to load this product right now.'
      })
  },
})

export const { clearSelectedProduct } = productSlice.actions

export default productSlice.reducer
