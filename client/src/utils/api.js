import axios from 'axios'
import { loadUserState } from './storage.js'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
})

api.interceptors.request.use((config) => {
  const userInfo = loadUserState()

  if (userInfo?.token) {
    config.headers.Authorization = `Bearer ${userInfo.token}`
  }

  return config
})

export default api
