import http from '@/api/http'
import { APP_CONFIG } from '@/shared/config/app.config'

/**
 * Register new user
 * @param {Object} credentials
 * @param {string} credentials.email
 * @param {string} credentials.password
 * @param {string} credentials.role
 * @returns {Promise}
 */
export const register = async (credentials) => {
  const response = await http.post('', {
    action: 'register',
    email: credentials.email,
    password: credentials.password,
    role: credentials.role || 'tester',
    admin_key: import.meta.env.VITE_ADMIN_REGISTER_KEY || ''
  })
  return response.data
}

/**
 * Login user
 * @param {Object} credentials
 * @param {string} credentials.email
 * @param {string} credentials.password
 * @returns {Promise}
 */
export const login = async (credentials) => {
  const response = await http.post('', {
    action: 'login',
    email: credentials.email,
    password: credentials.password,
  })
  return response.data
}

/**
 * Logout user (optional endpoint)
 * @returns {Promise}
 */
export const logout = async () => {
  try {
    const token = localStorage.getItem(APP_CONFIG.tokenKey)
    const response = await http.post('', {
      action: 'logout',
      token: token
    })
    return response.data
  } catch (error) {
    // Silent fail - logout happens locally anyway
    console.error('Logout API error:', error)
  }
}

/**
 * Get current user info (optional endpoint)
 * @returns {Promise}
 */
export const whoami = async () => {
  const params = new URLSearchParams({ action: 'whoami' })
  const response = await http.get(`?${params.toString()}`)
  return response.data
}
