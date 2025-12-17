import { ref, onMounted, watch } from 'vue'
import { APP_CONFIG } from '@/shared/config/app.config'

const THEME_DARK = 'dark'
const THEME_LIGHT = 'light'

export const useTheme = () => {
  const theme = ref(THEME_LIGHT)

  const initTheme = () => {
    const savedTheme = localStorage.getItem(APP_CONFIG.themeKey)
    
    if (savedTheme) {
      theme.value = savedTheme
    } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      theme.value = prefersDark ? THEME_DARK : THEME_LIGHT
    }
    
    applyTheme()
  }

  const applyTheme = () => {
    if (theme.value === THEME_DARK) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const toggleTheme = () => {
    theme.value = theme.value === THEME_DARK ? THEME_LIGHT : THEME_DARK
  }

  const setTheme = (newTheme) => {
    theme.value = newTheme
  }

  const isDark = () => {
    return theme.value === THEME_DARK
  }

  // Watch for theme changes and persist
  watch(theme, (newTheme) => {
    localStorage.setItem(APP_CONFIG.themeKey, newTheme)
    applyTheme()
  })

  return {
    theme,
    initTheme,
    toggleTheme,
    setTheme,
    isDark,
  }
}
