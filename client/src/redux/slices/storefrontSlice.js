import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import defaultStorefrontSettings from '../../data/storefrontSettings.js'
import api from '../../utils/api.js'

export const fetchStorefrontSettings = createAsyncThunk(
  'storefront/fetchStorefrontSettings',
  async () => {
    try {
      const { data } = await api.get('/storefront')

      return {
        settings: data.settings || defaultStorefrontSettings,
        notice:
          data.source === 'demo'
            ? 'Homepage and footer content are currently being served by demo storefront settings.'
            : '',
      }
    } catch {
      return {
        settings: defaultStorefrontSettings,
        notice:
          'Homepage and footer content are currently using local starter storefront settings.',
      }
    }
  },
)

const storefrontSlice = createSlice({
  name: 'storefront',
  initialState: {
    settings: defaultStorefrontSettings,
    status: 'idle',
    notice: '',
  },
  reducers: {
    hydrateStorefrontSettings: (state, action) => {
      state.settings = {
        ...state.settings,
        ...action.payload,
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStorefrontSettings.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchStorefrontSettings.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.settings = action.payload.settings
        state.notice = action.payload.notice
      })
      .addCase(fetchStorefrontSettings.rejected, (state) => {
        state.status = 'failed'
      })
  },
})

export const { hydrateStorefrontSettings } = storefrontSlice.actions

export default storefrontSlice.reducer
