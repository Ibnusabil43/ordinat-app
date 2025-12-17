# Ordinat App

> **Status:** 🚧 This project is under active development and subject to ongoing improvements and feature additions.

## Architecture Overview

### Tech Stack

| Technology | Purpose |
|------------|---------|
| **Vue 3** | Modern reactive framework with Composition API |
| **Vite** | Fast development server and optimized production builds |
| **Pinia** | Intuitive state management |
| **Tailwind CSS** | Utility-first CSS framework for rapid UI development |
| **Google Apps Script** | Serverless backend with direct spreadsheet access |

### Design Principles

1. **Feature-Based Structure** - Code organized by business features, not technical layers
2. **Separation of Concerns** - Clear boundaries between UI, business logic, and data
3. **Scalability** - Easy to add new features without modifying existing code
4. **Maintainability** - Consistent patterns and conventions throughout

---

## Frontend Architecture

### Project Structure

```
src/
├── app/                    # Application core
│   ├── layout/            # Shell components (Navbar, Footer)
│   ├── router/            # Route configuration & guards
│   └── theme/             # Theme management
│
├── features/              # Business features (self-contained modules)
│   ├── auth/             # Authentication
│   │   ├── pages/        # Route components
│   │   ├── components/   # Feature-specific UI
│   │   ├── auth.api.js   # API client
│   │   ├── auth.store.js # State management
│   │   └── auth.routes.js# Route definitions
│   │
│   ├── search/           # Search functionality
│   └── admin/            # Admin features
│
├── shared/               # Reusable code across features
│   ├── ui/              # Reusable components (Button, Input, Card)
│   ├── utils/           # Pure utility functions
│   └── config/          # App configuration & constants
│
├── api/                 # HTTP client setup
└── styles/              # Global styles
```

### State Management Pattern (Pinia)

Each feature has its own store with:
- **State** - Reactive data
- **Getters** - Computed values
- **Actions** - Business logic & API calls

```javascript
export const useFeatureStore = defineStore('feature', () => {
  const data = ref(null)
  const loading = ref(false)
  const error = ref(null)
  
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
  
  return { data, loading, error, fetchData }
})
```

### Component Hierarchy

- **Page Components** - Compose features, connect store to components
- **Smart Components** - Handle feature-specific logic, emit events
- **Dumb Components** - Pure UI, no business logic, highly reusable

---

## Backend Architecture

### Google Apps Script Design

**Single Endpoint with Action-Based Routing:**
```
?action=login
?action=register
?action=search
?action=logout
```

**Why Action-Based?**
- Single Web App URL (easier deployment)
- Easy to add new actions
- Consistent response format
- Simple routing logic

### Standard Response Format

**Success:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description"
}
```

### Caching Strategy

Uses `CacheService.getScriptCache()` for:
- **Search results** - Short TTL (10 seconds)
- **Authentication tokens** - Long TTL (24 hours)
- **Static data** - Configuration & constants

---

## Authentication System

### Flow Architecture

```
┌──────────────┐           ┌──────────────┐           ┌─────────────┐
│   Frontend   │◄─────────►│   Backend    │◄─────────►│Google Sheets│
│   (Vue 3)    │   HTTP    │(Apps Script) │   Data    │ AUTH_USERS  │
└──────────────┘           └──────────────┘           └─────────────┘
```

### Frontend Components

- **Service Layer** (`services/auth.service.js`) - Clean API interface
- **Store** (`features/auth/auth.store.js`) - State management & token handling
- **API Client** (`features/auth/auth.api.js`) - Backend communication
- **Pages** - Login & Registration routes
- **Route Guards** - Authentication & authorization checks

### Backend Security

- **Password Hashing** - SHA-256 with salt
- **Token-Based Auth** - UUID tokens cached for 24 hours
- **Email Validation** - Regex pattern matching
- **Email Normalization** - Case-insensitive lookup

---

## Role-Based Access Control (RBAC)

### Roles

- **Tester** - Can search participant data
- **Admin** - Full access including user management
- **Supervisor** - (Future) View logs and search

### Route Protection

Routes can specify:
- `requiresAuth: true` - Must be logged in
- `requiresRole: 'admin'` - Must have specific role

Route guards automatically check authentication and authorization before allowing access.

---

## Adding New Features

### Step-by-Step Process

1. **Create Feature Module** in `src/features/<feature>/`
   ```
   pages/
   components/
   <feature>.api.js
   <feature>.store.js
   <feature>.routes.js
   ```

2. **Define API Interface** (`<feature>.api.js`)
   - Create functions that call backend with `action=<feature>`

3. **Create Pinia Store** (`<feature>.store.js`)
   - State, getters, and actions
   - Call API functions from actions

4. **Define Routes** (`<feature>.routes.js`)
   - Export route configuration array
   - Set meta fields for auth/role requirements

5. **Register Routes** in `app/router/index.js`
   - Import and spread feature routes

6. **Implement Backend Handler** in `backend/Code.gs`
   - Add case in `doGet(e)` switch statement
   - Implement handler function

7. **Add Navigation** (if needed)
   - Update `app/layout/Navbar.vue`

---

## Best Practices

### Component Naming
- **Pages**: `<Feature>Page.vue` (e.g., `DashboardPage.vue`)
- **Components**: Descriptive (e.g., `SearchBar.vue`, `ParticipantCard.vue`)
- **Shared UI**: Generic (e.g., `Button.vue`, `Input.vue`)

### State Management
- Keep component state local when possible
- Use store for shared/persistent state
- API calls always in store actions (never in components)

### Error Handling
- Always use try/catch in async actions
- Reset error state before new requests
- Provide user-friendly error messages

### Performance
- Debounce search inputs
- Lazy load routes
- Cache API responses
- Use `v-show` for frequently toggled elements
- Use `v-if` for conditionally rendered elements

---

## Future Roadmap

Potential features under consideration:
- Activity logging and audit trail
- Export results (Excel/PDF)
- Admin user management interface
- Advanced filtering (by class, date range, subtests)
- Real-time notifications
- TypeScript migration
- Comprehensive test suite

---

For detailed architecture documentation, see [ARCHITECTURE.md](ARCHITECTURE.md).
