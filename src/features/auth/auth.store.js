import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as apiLogin, register as apiRegister, logout as apiLogout } from './auth.api'
import { APP_CONFIG, PERMISSIONS } from '@/shared/config/app.config'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(null)
  const user = ref(null)
  const expiresAt = ref(null)
  const loading = ref(false)
  const error = ref(null)

  // Computed
  const isAuthenticated = computed(() => {
    if (!token.value || !expiresAt.value) return false
    return new Date(expiresAt.value) > new Date()
  })

  const userRole = computed(() => user.value?.role || null)

  const hasPermission = (permission) => {
    if (!userRole.value) return false
    return PERMISSIONS[userRole.value]?.includes(permission) || false
  }

  // Actions
  const register = async (credentials) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiRegister(credentials)

      if (response.success) {
        return { 
          success: true, 
          message: response.message || 'Registrasi berhasil! Silakan login.'
        }
      } else {
        error.value = response.message || 'Registrasi gagal'
        return { success: false, message: error.value }
      }
    } catch (err) {
      error.value = err.response?.data?.message || 'Terjadi kesalahan saat registrasi'
      return { success: false, message: error.value }
    } finally {
      loading.value = false
    }
  }

  const login = async (credentials) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiLogin(credentials)

      if (response.success) {
        // Handle both flat and nested response formats
        const data = response.data || response
        
        token.value = data.token
        user.value = {
          email: data.email || credentials.email,
          role: data.role,
        }
        expiresAt.value = data.expires_at

        // Persist to localStorage
        persistAuth()

        return { success: true }
      } else {
        error.value = response.message || 'Login gagal'
        return { success: false, message: error.value }
      }
    } catch (err) {
      error.value = err.response?.data?.message || 'Terjadi kesalahan saat login'
      return { success: false, message: error.value }
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    try {
      await apiLogout()
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      clearAuth()
    }
  }

  const persistAuth = () => {
    localStorage.setItem(APP_CONFIG.tokenKey, token.value)
    localStorage.setItem(APP_CONFIG.userKey, JSON.stringify({
      user: user.value,
      expiresAt: expiresAt.value,
    }))
  }

  const loadAuth = () => {
    const savedToken = localStorage.getItem(APP_CONFIG.tokenKey)
    const savedUserData = localStorage.getItem(APP_CONFIG.userKey)

    if (savedToken && savedUserData) {
      try {
        const userData = JSON.parse(savedUserData)
        token.value = savedToken
        user.value = userData.user
        expiresAt.value = userData.expiresAt

        // Check if token is expired
        if (!isAuthenticated.value) {
          clearAuth()
        }
      } catch (err) {
        console.error('Error loading auth:', err)
        clearAuth()
      }
    }
  }

  const clearAuth = () => {
    token.value = null
    user.value = null
    expiresAt.value = null
    localStorage.removeItem(APP_CONFIG.tokenKey)
    localStorage.removeItem(APP_CONFIG.userKey)
  }

  return {
    token,
    user,
    expiresAt,
    loading,
    error,
    isAuthenticated,
    userRole,
    hasPermission,
    register,
    login,
    logout,
    loadAuth,
    clearAuth,
  }
})
