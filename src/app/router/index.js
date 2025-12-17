import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/features/auth/auth.store'
import authRoutes from '@/features/auth/auth.routes'
import searchRoutes from '@/features/search/search.routes'

const routes = [
  ...authRoutes,
  ...searchRoutes,
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Navigation guard
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const requiresAuth = to.meta.requiresAuth !== false
  const guestOnly = to.meta.guestOnly === true

  // If route requires authentication and user is not authenticated
  if (requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } 
  // If route is for guests only (login/register) and user is authenticated
  else if (guestOnly && authStore.isAuthenticated) {
    next('/dashboard')
  } 
  // Otherwise, proceed
  else {
    next()
  }
})

export default router
