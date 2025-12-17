import axios from 'axios'
import { APP_CONFIG } from '@/shared/config/app.config'
import { useAuthStore } from '@/features/auth/auth.store'
import router from '@/app/router'

const http = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: 30000,
})

// Request interceptor - attach token as query parameter
// (Google Apps Script doGet doesn't support custom headers)
http.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore()
    const token = authStore.token

    if (token && config.url) {
      const separator = config.url.includes('?') ? '&' : '?'
      config.url = config.url + separator + 'token=' + encodeURIComponent(token)
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - handle errors
http.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      const authStore = useAuthStore()
      authStore.logout()
      router.push('/login')
    }

    return Promise.reject(error)
  }
)

export default http
