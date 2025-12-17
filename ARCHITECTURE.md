# Architecture & Future-Proofing Guide

This document explains the architectural decisions and how to extend the application for future features.

## 🏗 Architecture Overview

### Design Principles

1. **Feature-Based Structure**: Code organized by business features, not technical layers
2. **Separation of Concerns**: Clear boundaries between UI, business logic, and data
3. **Scalability**: Easy to add new features without modifying existing code
4. **Maintainability**: Consistent patterns and conventions throughout

### Tech Stack Rationale

| Technology | Why Chosen |
|------------|-----------|
| **Vue 3** | Modern reactive framework, composition API for better code organization |
| **Vite** | Fast development, optimal production builds |
| **Pinia** | Intuitive state management, TypeScript-ready |
| **Tailwind CSS** | Rapid UI development, consistent design system |
| **Google Apps Script** | No server costs, direct spreadsheet access, automatic scaling |

## 📐 Frontend Architecture

### Folder Structure Philosophy

```
src/
├── app/                    # Application core (router, theme, shell)
├── features/               # Business features (auth, search, admin)
├── shared/                 # Reusable code across features
│   ├── ui/                # Dumb components (no business logic)
│   ├── utils/             # Pure functions
│   └── config/            # Constants and configuration
├── api/                   # HTTP client and API setup
└── styles/                # Global styles
```

**Key Principles**:
- Features are self-contained modules
- Each feature owns its: pages, components, API calls, state, routes
- Shared code must be truly reusable (no feature-specific logic)
- Utils are pure functions (no side effects)

### State Management Pattern

**Pinia Stores Structure**:

```javascript
// feature.store.js
export const useFeatureStore = defineStore('feature', () => {
  // State
  const data = ref(null)
  const loading = ref(false)
  const error = ref(null)
  
  // Computed (getters)
  const hasData = computed(() => data.value !== null)
  
  // Actions
  const fetchData = async () => {
    loading.value = true
    try {
      const result = await apiCall()
      data.value = result
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }
  
  return { data, loading, error, hasData, fetchData }
})
```

**Store Responsibilities**:
- API calls (orchestration)
- Data caching and normalization
- Loading/error states
- Business logic

**Component Responsibilities**:
- UI rendering
- User interactions
- Calling store actions
- Minimal business logic

### Component Patterns

#### 1. Page Components
```vue
<!-- features/search/pages/DashboardPage.vue -->
<template>
  <div>
    <SearchBar @search="handleSearch" />
    <ResultsList :results="results" />
  </div>
</template>

<script setup>
import { useSearchStore } from '../search.store'

const searchStore = useSearchStore()

const handleSearch = (query) => {
  searchStore.search(query)
}
</script>
```

**Purpose**: Compose feature, connect store to components

#### 2. Smart Components (Container)
```vue
<!-- features/search/components/SearchBar.vue -->
<script setup>
import { ref } from 'vue'
import debounce from 'lodash.debounce'

const emit = defineEmits(['search'])

const query = ref('')

const debouncedSearch = debounce((value) => {
  emit('search', value)
}, 500)

const handleInput = (value) => {
  query.value = value
  debouncedSearch(value)
}
</script>
```

**Purpose**: Handle feature-specific logic, emit events upward

#### 3. Dumb Components (Presentational)
```vue
<!-- shared/ui/Button.vue -->
<template>
  <button :class="buttonClasses" @click="emit('click', $event)">
    <slot />
  </button>
</template>

<script setup>
const props = defineProps({ variant: String })
const emit = defineEmits(['click'])

const buttonClasses = computed(() => {
  // Pure presentation logic
})
</script>
```

**Purpose**: Pure UI, no business logic, reusable

### Routing Strategy

```javascript
// app/router/index.js
const routes = [
  ...authRoutes,      // From features/auth/auth.routes.js
  ...searchRoutes,    // From features/search/search.routes.js
  ...adminRoutes,     // From features/admin/admin.routes.js (future)
]
```

**Route Guards**:
- Authentication: Check if user is logged in
- Authorization: Check if user has required role
- Data loading: Prefetch data before entering route

## 🔌 Backend Architecture

### API Design Pattern: Action-Based Routing

```javascript
// Single endpoint: ?action=<action_name>
function doGet(e) {
  const action = e.parameter.action
  
  switch(action) {
    case 'login': return handleLogin(e)
    case 'search': return handleSearch(e)
    case 'stats': return handleStats(e)     // Future
    case 'logs': return handleLogs(e)       // Future
  }
}
```

**Why Action-Based?**
- Single Web App URL (easier deployment)
- Easy to add new actions
- Consistent response format
- Simple routing logic

### Response Format Standard

```javascript
// Success
{
  "success": true,
  "data": { ... },        // Optional
  "participants": [ ... ], // Or other data key
  "message": "..."        // Optional
}

// Error
{
  "success": false,
  "message": "Error description"
}
```

### Caching Strategy

```javascript
const cache = CacheService.getScriptCache()

// Cache search results
const cacheKey = 'search_' + normalizeName(query)
cache.put(cacheKey, JSON.stringify(results), 10) // 10 seconds

// Cache tokens
cache.put('token_' + token, JSON.stringify(userData), 86400) // 24 hours
```

**Cache Use Cases**:
- Search results (short TTL)
- Authentication tokens (long TTL)
- Static data (configuration)

## 🚀 Adding New Features

### Step-by-Step: Adding a Statistics Feature

#### 1. Create Feature Module

```bash
src/features/stats/
├── pages/
│   └── StatsPage.vue
├── components/
│   ├── StatsChart.vue
│   └── StatsSummary.vue
├── stats.api.js
├── stats.store.js
└── stats.routes.js
```

#### 2. Define API Interface

```javascript
// features/stats/stats.api.js
import http from '@/api/http'

export const getStats = async (dateRange) => {
  const params = new URLSearchParams({
    action: 'stats',
    start_date: dateRange.start,
    end_date: dateRange.end,
  })
  
  const response = await http.get(`?${params.toString()}`)
  return response.data
}
```

#### 3. Create Store

```javascript
// features/stats/stats.store.js
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getStats } from './stats.api'

export const useStatsStore = defineStore('stats', () => {
  const stats = ref(null)
  const loading = ref(false)
  
  const fetchStats = async (dateRange) => {
    loading.value = true
    try {
      const result = await getStats(dateRange)
      stats.value = result.stats
    } finally {
      loading.value = false
    }
  }
  
  return { stats, loading, fetchStats }
})
```

#### 4. Define Routes

```javascript
// features/stats/stats.routes.js
export default [
  {
    path: '/stats',
    name: 'Stats',
    component: () => import('./pages/StatsPage.vue'),
    meta: { 
      requiresAuth: true,
      requiresRole: 'admin', // Only admins can view
    },
  },
]
```

#### 5. Register Routes

```javascript
// app/router/index.js
import statsRoutes from '@/features/stats/stats.routes'

const routes = [
  ...authRoutes,
  ...searchRoutes,
  ...statsRoutes,  // Add new routes
]
```

#### 6. Implement Backend Handler

```javascript
// backend/Code.gs
function handleStats(e) {
  const authResult = authenticateRequest(e)
  
  if (!authResult.success) {
    return createJsonResponse(authResult)
  }
  
  // Check if user is admin
  if (authResult.user.role !== 'admin') {
    return createJsonResponse({
      success: false,
      message: 'Access denied'
    })
  }
  
  const startDate = e.parameter.start_date
  const endDate = e.parameter.end_date
  
  const stats = calculateStats(startDate, endDate)
  
  return createJsonResponse({
    success: true,
    stats: stats
  })
}

function calculateStats(startDate, endDate) {
  // Implementation here
  return {
    totalSubmissions: 0,
    bySubtest: {},
    byDate: {}
  }
}
```

#### 7. Add Navigation

```vue
<!-- app/layout/Navbar.vue -->
<template>
  <nav>
    <router-link to="/dashboard">Dashboard</router-link>
    <router-link v-if="isAdmin" to="/stats">Statistics</router-link>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/features/auth/auth.store'

const authStore = useAuthStore()
const isAdmin = computed(() => authStore.userRole === 'admin')
</script>
```

## 🔐 Role-Based Access Control (RBAC)

### Current Roles

```javascript
// shared/config/app.config.js
export const ROLES = {
  TESTER: 'tester',
  ADMIN: 'admin',
  SUPERVISOR: 'supervisor',  // Future
}

export const PERMISSIONS = {
  [ROLES.TESTER]: ['search'],
  [ROLES.ADMIN]: ['search', 'manage_users', 'view_logs'],
  [ROLES.SUPERVISOR]: ['search', 'view_logs'],
}
```

### Route Protection

```javascript
// app/router/index.js
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  const requiresAuth = to.meta.requiresAuth !== false
  const requiredRole = to.meta.requiresRole
  
  if (requiresAuth && !authStore.isAuthenticated) {
    return next('/login')
  }
  
  if (requiredRole && authStore.userRole !== requiredRole) {
    return next('/unauthorized')
  }
  
  next()
})
```

### Component-Level Protection

```vue
<template>
  <div>
    <Button v-if="canManageUsers" @click="openUserManager">
      Manage Users
    </Button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/features/auth/auth.store'

const authStore = useAuthStore()

const canManageUsers = computed(() => 
  authStore.hasPermission('manage_users')
)
</script>
```

## 📊 Future Feature Ideas

### 1. Activity Logs

**Purpose**: Track tester searches for audit trail

**Implementation**:
```javascript
// Backend: Log search activity
function handleSearch(e) {
  const authResult = authenticateRequest(e)
  // ... existing search logic ...
  
  // Log activity
  logActivity({
    user: authResult.user.email,
    action: 'search',
    query: e.parameter.name,
    timestamp: new Date()
  })
}

function logActivity(activity) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID)
  let logSheet = ss.getSheetByName('ACTIVITY_LOGS')
  
  if (!logSheet) {
    logSheet = ss.insertSheet('ACTIVITY_LOGS')
    logSheet.appendRow(['timestamp', 'user', 'action', 'query'])
  }
  
  logSheet.appendRow([
    activity.timestamp,
    activity.user,
    activity.action,
    activity.query
  ])
}
```

### 2. Export Results

**Purpose**: Download search results as Excel/PDF

**Implementation**:
```javascript
// Frontend: features/export/export.api.js
export const exportResults = async (participants, format = 'xlsx') => {
  // Generate file client-side or request from backend
  const blob = generateExcel(participants)
  downloadBlob(blob, `results_${Date.now()}.xlsx`)
}

// Using library like xlsx or jspdf
import * as XLSX from 'xlsx'

function generateExcel(participants) {
  const workbook = XLSX.utils.book_new()
  const worksheet = XLSX.utils.json_to_sheet(flattenData(participants))
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Results')
  return XLSX.write(workbook, { type: 'blob' })
}
```

### 3. User Management (Admin)

**Purpose**: Admin can add/edit/deactivate users

**Implementation**:
```javascript
// Backend: User CRUD operations
function handleManageUsers(e) {
  const authResult = authenticateRequest(e)
  
  if (authResult.user.role !== 'admin') {
    return createJsonResponse({ success: false, message: 'Forbidden' })
  }
  
  const operation = e.parameter.operation // 'list', 'add', 'update', 'delete'
  
  switch(operation) {
    case 'list': return listUsers()
    case 'add': return addUser(e.parameter)
    case 'update': return updateUser(e.parameter)
    case 'deactivate': return deactivateUser(e.parameter.email)
  }
}
```

### 4. Push Notifications

**Purpose**: Notify when new submissions arrive

**Implementation**:
- Use Server-Sent Events (SSE) or WebSockets alternative
- Or: Periodic polling with "new submissions" badge
- Backend: Track last submission timestamp per user

### 5. Advanced Filters

**Purpose**: Filter by class, date range, specific subtests

**Implementation**:
```javascript
// Enhanced search store
const filters = ref({
  name: '',
  kelas: '',
  subtests: [],
  dateRange: null
})

const searchWithFilters = async () => {
  const params = new URLSearchParams({
    action: 'search',
    name: filters.value.name,
    kelas: filters.value.kelas,
    subtests: filters.value.subtests.join(','),
    start_date: filters.value.dateRange?.start,
    end_date: filters.value.dateRange?.end,
  })
  
  const response = await http.get(`?${params.toString()}`)
  return response.data
}
```

## 🧪 Testing Strategy

### Unit Tests (Future)

```javascript
// tests/unit/utils/normalize.spec.js
import { describe, it, expect } from 'vitest'
import { normalize } from '@/shared/utils/normalize'

describe('normalize', () => {
  it('converts to lowercase', () => {
    expect(normalize('HELLO')).toBe('hello')
  })
  
  it('trims whitespace', () => {
    expect(normalize('  hello  ')).toBe('hello')
  })
})
```

### Integration Tests (Future)

```javascript
// tests/integration/auth.spec.js
import { mount } from '@vue/test-utils'
import LoginPage from '@/features/auth/pages/LoginPage.vue'

describe('LoginPage', () => {
  it('submits login form', async () => {
    const wrapper = mount(LoginPage)
    
    await wrapper.find('input[type="email"]').setValue('test@example.com')
    await wrapper.find('input[type="password"]').setValue('password')
    await wrapper.find('form').trigger('submit')
    
    // Assert API was called
  })
})
```

## 📚 Best Practices

### 1. Component Naming
- Pages: `<Feature>Page.vue` (e.g., `DashboardPage.vue`)
- Components: Descriptive names (e.g., `SearchBar.vue`, `ParticipantCard.vue`)
- Shared UI: Generic names (e.g., `Button.vue`, `Input.vue`)

### 2. File Organization
- One component per file
- Related components in same folder
- Index files for barrel exports (if needed)

### 3. State Management
- Keep component state local when possible
- Use store for shared state
- Avoid prop drilling (use store instead)

### 4. API Calls
- Always in store actions (never in components)
- Handle loading/error states
- Use try/catch blocks

### 5. Error Handling
```javascript
const fetchData = async () => {
  loading.value = true
  error.value = null  // Reset error
  
  try {
    const result = await apiCall()
    data.value = result
  } catch (err) {
    error.value = err.response?.data?.message || 'Unknown error'
    console.error('Fetch error:', err)
  } finally {
    loading.value = false
  }
}
```

### 6. Performance
- Use `v-show` for frequently toggled elements
- Use `v-if` for conditionally rendered elements
- Debounce search inputs
- Lazy load routes
- Cache API responses

## 🔄 Migration Path

### From v1.0 to v2.0 (Example)

**Add TypeScript**:
1. Install: `npm install -D typescript vue-tsc`
2. Rename `.js` → `.ts`
3. Add types incrementally
4. Update `vite.config.ts`

**Add Vitest**:
1. Install: `npm install -D vitest @vue/test-utils`
2. Create `vitest.config.ts`
3. Add test scripts to `package.json`
4. Write tests for critical paths

**Add i18n** (Internationalization):
1. Install: `npm install vue-i18n`
2. Create translation files
3. Wrap strings in `$t()` function

## 📖 Documentation Standards

### Component Documentation

```vue
<!-- 
  @component SearchBar
  @description Debounced search input with autocomplete
  @emits search - Fired when user types (debounced)
  @emits selectSuggestion - Fired when suggestion is clicked
  @example
  <SearchBar
    v-model="query"
    :suggestions="['John', 'Jane']"
    @search="handleSearch"
  />
-->
<template>
  <!-- ... -->
</template>
```

### Function Documentation

```javascript
/**
 * Normalize string for comparison
 * @param {string} str - Input string
 * @returns {string} Lowercase, trimmed string
 * @example
 * normalize('  HELLO  ') // returns 'hello'
 */
export const normalize = (str) => {
  return str.toLowerCase().trim()
}
```

## 🎯 Conclusion

This architecture provides:
- ✅ Clear separation of concerns
- ✅ Easy to test
- ✅ Easy to extend
- ✅ Consistent patterns
- ✅ Scalable structure

Follow these patterns when adding new features to maintain code quality and developer productivity.

---

**Questions?** Review existing features for implementation examples.
