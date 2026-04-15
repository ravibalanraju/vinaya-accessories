import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../../utils/api.js'
import {
  clearUserState,
  loadUserState,
  saveUserState,
} from '../../utils/storage.js'

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    'We could not complete that request. Please try again.'
  )
}

export const loginUser = createAsyncThunk(
  'user/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/login', credentials)
      return data
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const registerUser = createAsyncThunk(
  'user/registerUser',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/register', payload)
      return data
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const userSlice = createSlice({
  name: 'user',
  initialState: {
    userInfo: loadUserState(),
    loading: false,
    error: '',
  },
  reducers: {
    logoutUser: (state) => {
      state.userInfo = null
      state.error = ''
      clearUserState()
    },
    clearAuthError: (state) => {
      state.error = ''
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = ''
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false
        state.userInfo = action.payload
        saveUserState(action.payload)
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true
        state.error = ''
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false
        state.userInfo = action.payload
        saveUserState(action.payload)
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { logoutUser, clearAuthError } = userSlice.actions

export default userSlice.reducer
