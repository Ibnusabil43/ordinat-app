<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from '@/features/auth/auth.store'
import { useTheme } from '@/app/theme/useTheme'

const authStore = useAuthStore()
const { initTheme } = useTheme()

onMounted(() => {
  // Initialize theme
  initTheme()
  
  // Load saved auth
  authStore.loadAuth()
})
</script>
