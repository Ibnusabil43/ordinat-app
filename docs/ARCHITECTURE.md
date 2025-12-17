# Authentication System Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Ordinat App v1.1                        │
│              Authentication System Architecture              │
└─────────────────────────────────────────────────────────────┘

┌──────────────┐           ┌──────────────┐
│   Frontend   │           │   Backend    │
│   (Vue 3)    │◄─────────►│ (Apps Script)│
└──────────────┘           └──────────────┘
                                  │
                                  ▼
                           ┌─────────────┐
                           │Google Sheets│
                           │ AUTH_USERS  │
                           └─────────────┘
```

---

## Frontend Architecture

```
src/
│
├── services/                         ◄── Service Layer (NEW)
│   └── auth.service.js              │   Clean API interface
│                                     │   Abstracts store calls
│
├── features/auth/                    ◄── Feature Module
│   │
│   ├── pages/                        ◄── Route Components
│   │   ├── LoginPage.vue            │   /login
│   │   └── RegisterPage.vue ✨NEW   │   /register
│   │
│   ├── components/                   ◄── UI Components
│   │   ├── LoginForm.vue            │   Updated with link
│   │   └── RegisterForm.vue ✨NEW   │   Full registration form
│   │
│   ├── auth.api.js                  ◄── API Client
│   │   ├── register() ✨NEW         │   Backend communication
│   │   ├── login()                  │
│   │   └── logout()                 │
│   │
│   ├── auth.store.js                ◄── State Management (Pinia)
│   │   ├── register() ✨NEW         │   Reactive auth state
│   │   ├── login()                  │   Token management
│   │   └── logout()                 │   User persistence
│   │
│   └── auth.routes.js               ◄── Route Definitions
│       ├── /login (guestOnly)       │   Route metadata
│       └── /register (guestOnly) ✨  │
│
└── app/router/                       ◄── Router Configuration
    └── index.js                      │   Enhanced guards
        └── beforeEach()              │   Auth + guest checks
```

---

## Backend Architecture

```
Google Apps Script (Code.gs)
│
├── Entry Point
│   └── doGet(e)
│       ├── action=register ✨NEW
│       ├── action=login
│       ├── action=logout
│       ├── action=search
│       └── action=whoami
│
├── Auth Handlers
│   ├── handleRegister(e) ✨NEW
│   │   ├── Validate email format
│   │   ├── Check uniqueness
│   │   ├── Hash password
│   │   └── Add to AUTH_USERS
│   │
│   ├── handleLogin(e)
│   │   ├── Normalize email ✨NEW
│   │   ├── Verify password
│   │   ├── Generate token
│   │   └── Cache token
│   │
│   └── handleLogout(e)
│       └── Remove token from cache
│
├── Utilities
│   ├── hashPassword() ✨IMPROVED
│   │   └── SHA-256 + salt
│   │
│   ├── isValidEmail() ✨NEW
│   │   └── Regex validation
│   │
│   ├── generateToken()
│   │   └── UUID generation
│   │
│   └── authenticateRequest()
│       └── Token validation
│
└── Data Layer
    └── SpreadsheetApp
        └── AUTH_USERS Sheet
            ├── email (normalized)
            ├── password_hash (salted)
            ├── role
            ├── is_active
            └── created_at
```

---

## Authentication Flow Diagrams

### Registration Flow (NEW)

```
User                Frontend              Backend              Database
│                      │                     │                     │
│  Visit /register    │                     │                     │
├──────────────────────►                     │                     │
│                      │                     │                     │
│  Fill form           │                     │                     │
│  - email             │                     │                     │
│  - password          │                     │                     │
│  - confirm pwd       │                     │                     │
├──────────────────────►                     │                     │
│                      │                     │                     │
│                      │  Validate input     │                     │
│                      ├────────┐            │                     │
│                      │        │            │                     │
│                      │◄───────┘            │                     │
│                      │                     │                     │
│                      │  POST register      │                     │
│                      ├─────────────────────►                     │
│                      │                     │                     │
│                      │                     │  Check email exists │
│                      │                     ├─────────────────────►
│                      │                     │◄─────────────────────
│                      │                     │  Not found ✓        │
│                      │                     │                     │
│                      │                     │  Hash password      │
│                      │                     ├────────┐            │
│                      │                     │        │            │
│                      │                     │◄───────┘            │
│                      │                     │                     │
│                      │                     │  INSERT user        │
│                      │                     ├─────────────────────►
│                      │                     │◄─────────────────────
│                      │                     │  Success            │
│                      │                     │                     │
│                      │  {success: true}    │                     │
│                      │◄─────────────────────                     │
│                      │                     │                     │
│  Show success msg    │                     │                     │
│◄──────────────────────                     │                     │
│                      │                     │                     │
│  Wait 2s...          │                     │                     │
│                      │                     │                     │
│  Redirect to /login  │                     │                     │
│◄──────────────────────                     │                     │
│                      │                     │                     │
```

### Login Flow

```
User                Frontend              Backend              Cache
│                      │                     │                     │
│  Visit /login        │                     │                     │
├──────────────────────►                     │                     │
│                      │                     │                     │
│  Enter credentials   │                     │                     │
├──────────────────────►                     │                     │
│                      │                     │                     │
│                      │  POST login         │                     │
│                      ├─────────────────────►                     │
│                      │                     │                     │
│                      │                     │  Find user          │
│                      │                     ├────────┐            │
│                      │                     │        │            │
│                      │                     │◄───────┘            │
│                      │                     │                     │
│                      │                     │  Verify hash        │
│                      │                     ├────────┐            │
│                      │                     │        │            │
│                      │                     │◄───────┘            │
│                      │                     │  Match ✓            │
│                      │                     │                     │
│                      │                     │  Generate token     │
│                      │                     ├─────────────────────►
│                      │                     │◄─────────────────────
│                      │                     │  Stored (24h)       │
│                      │                     │                     │
│                      │  {token, user}      │                     │
│                      │◄─────────────────────                     │
│                      │                     │                     │
│  Store in localStorage                    │                     │
│◄──────────────────────                     │                     │
│                      │                     │                     │
│  Redirect to /dashboard                   │                     │
│◄──────────────────────                     │                     │
│                      │                     │                     │
```

### Route Guard Flow

```
User navigates
      │
      ▼
┌─────────────┐
│ Router      │
│ beforeEach()│
└─────────────┘
      │
      ├──► Is route protected?
      │         │
      │         ├──► YES ──► Is authenticated?
      │         │              │
      │         │              ├──► YES ──► Allow
      │         │              │
      │         │              └──► NO ──► Redirect to /login
      │         │
      │         └──► NO (public route)
      │                  │
      │                  └──► Is guestOnly?
      │                           │
      │                           ├──► YES ──► Is authenticated?
      │                           │              │
      │                           │              ├──► YES ──► Redirect to /dashboard
      │                           │              │
      │                           │              └──► NO ──► Allow
      │                           │
      │                           └──► NO ──► Allow
      │
      ▼
  Navigate to route
```

---

## Security Architecture

### Password Security

```
                      Registration/Login
                             │
                             ▼
┌────────────────────────────────────────────────┐
│         Password Input: "mypassword"           │
└────────────────────────────────────────────────┘
                             │
                             ▼
┌────────────────────────────────────────────────┐
│  Add Salt (Before + After)                     │
│  "ordinat_app_salt_2025" + password + salt     │
└────────────────────────────────────────────────┘
                             │
                             ▼
┌────────────────────────────────────────────────┐
│         SHA-256 Hash                           │
│  Utilities.computeDigest(SHA_256, salted)      │
└────────────────────────────────────────────────┘
                             │
                             ▼
┌────────────────────────────────────────────────┐
│  Convert to Hex String                         │
│  "a1b2c3d4e5f6..."                             │
└────────────────────────────────────────────────┘
                             │
                             ▼
┌────────────────────────────────────────────────┐
│  Store in AUTH_USERS.password_hash             │
└────────────────────────────────────────────────┘
```

### Token Lifecycle

```
┌──────────┐
│  Login   │
└────┬─────┘
     │
     ▼
┌────────────────┐
│ Generate UUID  │
│ token          │
└────┬───────────┘
     │
     ▼
┌────────────────┐         ┌──────────────┐
│ Store in       │────────►│ CacheService │
│ CacheService   │         │ (24h TTL)    │
└────┬───────────┘         └──────────────┘
     │
     │
     ▼
┌────────────────┐         ┌──────────────┐
│ Return to      │────────►│ localStorage │
│ Frontend       │         │ (persistent) │
└────┬───────────┘         └──────────────┘
     │
     │
     ▼
┌────────────────┐
│ Attach to all  │
│ API requests   │
└────┬───────────┘
     │
     │
     ▼
┌────────────────┐         ┌──────────────┐
│ Validate on    │────────►│ Check cache  │
│ each request   │         │ Check expiry │
└────┬───────────┘         └──────────────┘
     │
     │
     ▼
┌────────────────┐
│ Allow/Deny     │
│ request        │
└────────────────┘
```

---

## Comparison: v1.0 vs v1.1

### Features Matrix

| Feature              | v1.0      | v1.1          |
|----------------------|-----------|---------------|
| User Registration    | ❌ Manual | ✅ Self-service|
| Login                | ✅         | ✅ Improved   |
| Logout               | ✅         | ✅            |
| Password Hashing     | SHA-256   | SHA-256 + Salt|
| Email Validation     | Basic     | Regex         |
| Email Normalization  | ❌         | ✅            |
| Route Guards         | Basic     | Enhanced      |
| Error Messages       | Specific  | Generic       |
| UX Indicators        | Basic     | Enhanced      |
| Documentation        | Basic     | Comprehensive |

### File Structure

```
v1.0                           v1.1
─────                          ─────
src/features/auth/             src/features/auth/
├── pages/                     ├── pages/
│   └── LoginPage.vue          │   ├── LoginPage.vue
│                              │   └── RegisterPage.vue ✨
├── components/                ├── components/
│   └── LoginForm.vue          │   ├── LoginForm.vue (updated)
│                              │   └── RegisterForm.vue ✨
├── auth.api.js                ├── auth.api.js (updated)
├── auth.store.js              ├── auth.store.js (updated)
└── auth.routes.js             └── auth.routes.js (updated)
                               
                               src/services/ ✨
                               └── auth.service.js
                               
                               docs/ ✨
                               ├── AUTHENTICATION.md
                               ├── MIGRATION.md
                               └── REFACTORING_SUMMARY.md
```

---

## Data Flow

### Complete Request Flow

```
┌────────────┐
│   User     │
└─────┬──────┘
      │
      │ 1. Interaction
      ▼
┌────────────┐
│ Vue        │
│ Component  │
└─────┬──────┘
      │
      │ 2. Call service
      ▼
┌────────────┐
│ Auth       │
│ Service    │
└─────┬──────┘
      │
      │ 3. Dispatch action
      ▼
┌────────────┐
│ Pinia      │
│ Store      │
└─────┬──────┘
      │
      │ 4. API call
      ▼
┌────────────┐
│ Auth API   │
│ Client     │
└─────┬──────┘
      │
      │ 5. HTTP request
      ▼
┌────────────┐
│ Axios      │
│ (http.js)  │
└─────┬──────┘
      │
      │ 6. Add token
      ▼
┌────────────┐
│ Apps       │
│ Script     │
└─────┬──────┘
      │
      │ 7. Route to handler
      ▼
┌────────────┐
│ Handler    │
│ Function   │
└─────┬──────┘
      │
      │ 8. Database query
      ▼
┌────────────┐
│ Google     │
│ Sheets     │
└─────┬──────┘
      │
      │ 9. Return data
      ▼
┌────────────┐
│ JSON       │
│ Response   │
└─────┬──────┘
      │
      │ 10. Update state
      ▼
┌────────────┐
│ Pinia      │
│ Store      │
└─────┬──────┘
      │
      │ 11. Update UI
      ▼
┌────────────┐
│ Vue        │
│ Component  │
└─────┬──────┘
      │
      │ 12. Render
      ▼
┌────────────┐
│   User     │
└────────────┘
```

---

**Architecture Version**: 1.1.0  
**Last Updated**: December 17, 2025  
**Status**: Production Ready
