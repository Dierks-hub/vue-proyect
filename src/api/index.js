import axios from 'axios'
import { useAuthStore } from '@/stores/auth'

const baseURL = `${import.meta.env.VITE_API}`

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
  },
})

api.interceptors.request.use(async (config) => {
  const authStore = useAuthStore()

  if (authStore.token && authStore.isTokenExpiringSoon) {
    console.log('Token is expiring soon, refreshing token...:', authStore.isTokenExpiringSoon)
    const response = await authStore.refreshToken()
    console.log('Token refreshed before request:', response)
  }

  if (authStore.token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${authStore.token}`
  }

  return config
})

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const authStore = useAuthStore()
    const status = err?.response?.status
    const original = err?.config

    if (!original) return Promise.reject(err)

    if ((status === 401 || status === 403) && !original._retry) {
      original._retry = true // ✅ importantísimo

      try {
        await authStore.refreshToken()

        original.headers = original.headers || {}
        original.headers.Authorization = `Bearer ${authStore.token}`

        return api.request(original)
      } catch (e) {
        authStore.logout()
        return Promise.reject(e)
      }
    }

    return Promise.reject(err)
  },
)
export default api
