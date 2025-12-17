/**
 * Authentication Service Layer
 * Provides clean interface for all auth operations
 */

import { useAuthStore } from '@/features/auth/auth.store'
import * as authApi from '@/features/auth/auth.api'

/**
 * Login user
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{success: boolean, message?: string}>}
 */
export const login = async (email, password) => {
  const authStore = useAuthStore()
  return await authStore.login({ email, password })
}

/**
 * Register new user
 * @param {string} email
 * @param {string} password
 * @param {string} role - Default: 'tester'
 * @returns {Promise<{success: boolean, message?: string}>}
 */
export const register = async (email, password, role = 'tester') => {
  const authStore = useAuthStore()
  return await authStore.register({ email, password, role })
}

/**
 * Logout current user
 * @returns {Promise<void>}
 */
export const logout = async () => {
  const authStore = useAuthStore()
  await authStore.logout()
}

/**
 * Get current authenticated user
 * @returns {Object|null}
 */
export const getCurrentUser = () => {
  const authStore = useAuthStore()
  return authStore.user
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export const isAuthenticated = () => {
  const authStore = useAuthStore()
  return authStore.isAuthenticated
}

/**
 * Get current auth token
 * @returns {string|null}
 */
export const getToken = () => {
  const authStore = useAuthStore()
  return authStore.token
}

/**
 * Check if user has specific permission
 * @param {string} permission
 * @returns {boolean}
 */
export const hasPermission = (permission) => {
  const authStore = useAuthStore()
  return authStore.hasPermission(permission)
}
