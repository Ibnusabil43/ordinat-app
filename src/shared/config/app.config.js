export const APP_CONFIG = {
  name: 'Ordinat App',
  version: '1.0.0',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '',
  pollingInterval: parseInt(import.meta.env.VITE_POLLING_INTERVAL) || 3000,
  searchDebounceDelay: 500,
  maxSearchResults: 20,
  maxSuggestions: 5,
  tokenKey: 'ordinat_auth_token',
  userKey: 'ordinat_user_data',
  themeKey: 'ordinat_theme',
}

export const ROLES = {
  TESTER: 'tester',
  ADMIN: 'admin',
  SUPERVISOR: 'supervisor', // future
}

export const PERMISSIONS = {
  [ROLES.TESTER]: ['search'],
  [ROLES.ADMIN]: ['search', 'manage_users'],
  [ROLES.SUPERVISOR]: ['search', 'view_logs'],
}
