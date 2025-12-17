# Authentication System Guide

## Overview

The Ordinat App uses a **custom token-based authentication system** with Google Apps Script as the backend. This guide covers the complete authentication flow including registration, login, and logout.

---

## 🔐 Authentication Flow

### 1. **Registration (Sign Up)**

**Endpoint**: `?action=register`

**Process**:
1. User fills in registration form:
   - Email (validated format)
   - Password (minimum 6 characters)
   - Confirm password (must match)
2. Frontend validates input
3. Request sent to backend
4. Backend checks:
   - Email format validity
   - Email uniqueness (no duplicates)
   - Password length (min 6 chars)
   - Role validity
5. Password is hashed with SHA-256 + salt
6. User added to `AUTH_USERS` sheet
7. Success response returned
8. User redirected to login page

**Request Parameters**:
```javascript
{
  action: 'register',
  email: 'user@example.com',
  password: 'password123',
  role: 'tester' // or 'admin'
}
```

**Response (Success)**:
```json
{
  "success": true,
  "message": "Registrasi berhasil! Silakan login dengan akun Anda."
}
```

**Response (Error)**:
```json
{
  "success": false,
  "message": "Email sudah terdaftar"
}
```

---

### 2. **Login**

**Endpoint**: `?action=login`

**Process**:
1. User enters email + password
2. Frontend validates input
3. Request sent to backend
4. Backend:
   - Normalizes email (lowercase, trim)
   - Finds user in `AUTH_USERS` sheet
   - Checks if account is active
   - Verifies password hash
   - Generates UUID token
   - Stores token in CacheService (24h expiry)
5. Token + user info returned
6. Frontend stores token + user in localStorage
7. User redirected to dashboard

**Request Parameters**:
```javascript
{
  action: 'login',
  email: 'user@example.com',
  password: 'password123'
}
```

**Response (Success)**:
```json
{
  "success": true,
  "token": "uuid-token-here",
  "email": "user@example.com",
  "role": "tester",
  "expires_at": "2025-12-18T14:30:00.000Z"
}
```

**Response (Error)**:
```json
{
  "success": false,
  "message": "Email atau password salah"
}
```

---

### 3. **Logout**

**Endpoint**: `?action=logout`

**Process**:
1. User clicks logout button
2. Frontend sends request with token
3. Backend removes token from cache
4. Frontend clears localStorage
5. User redirected to login page

---

## 🔒 Security Features

### Password Security
- **Hashing**: SHA-256 with application-wide salt
- **No plaintext storage**: Passwords never stored in plain text
- **Minimum length**: 6 characters enforced
- **Salt**: `ordinat_app_salt_2025` + password + salt

### Email Security
- **Normalization**: All emails converted to lowercase and trimmed
- **Validation**: Regex pattern validation
- **Uniqueness**: Duplicate email check on registration

### Token Security
- **Format**: UUID (random, unpredictable)
- **Expiry**: 24 hours default
- **Storage**: Google Apps Script CacheService
- **Transmission**: Query parameter (Google Apps Script limitation)

### Error Messages
- **Generic messages**: "Email atau password salah" (no info leakage)
- **No user enumeration**: Same error for wrong email/password

### Account Security
- **Active status**: `is_active` flag in database
- **Role-based access**: `tester` / `admin` roles
- **Token validation**: Every protected endpoint checks token validity

---

## 📊 AUTH_USERS Sheet Structure

| Column | Type | Description | Example |
|--------|------|-------------|---------|
| `email` | String | User email (lowercase) | `user@example.com` |
| `password_hash` | String | SHA-256 hashed password | `a1b2c3d4...` |
| `role` | String | User role | `tester` or `admin` |
| `is_active` | Boolean | Account status | `TRUE` or `FALSE` |
| `created_at` | Date | Registration timestamp | `2025-12-17 14:30:00` |

---

## 🎨 Frontend Components

### Auth Service Layer
**File**: `src/services/auth.service.js`

Provides clean interface for auth operations:
```javascript
import { login, register, logout, isAuthenticated } from '@/services/auth.service'

// Register
await register('user@example.com', 'password123', 'tester')

// Login
await login('user@example.com', 'password123')

// Logout
await logout()

// Check auth
if (isAuthenticated()) { ... }
```

### Auth Store (Pinia)
**File**: `src/features/auth/auth.store.js`

Manages auth state:
- `token` - Auth token
- `user` - User object { email, role }
- `expiresAt` - Token expiration
- `loading` - Request state
- `error` - Error messages
- `isAuthenticated` - Computed property
- `userRole` - Computed property
- `hasPermission(permission)` - Permission check

### Components
1. **LoginForm** (`src/features/auth/components/LoginForm.vue`)
   - Email + password inputs
   - Validation
   - Loading state
   - Error display
   - Link to register page

2. **RegisterForm** (`src/features/auth/components/RegisterForm.vue`)
   - Email + password + confirm password
   - Real-time validation
   - Password strength indicator
   - Success message
   - Auto-redirect after 2s

3. **LoginPage** (`src/features/auth/pages/LoginPage.vue`)
   - Login card layout
   - Theme toggle
   - Branding

4. **RegisterPage** (`src/features/auth/pages/RegisterPage.vue`)
   - Register card layout
   - Theme toggle
   - Branding

---

## 🛣 Route Guards

**File**: `src/app/router/index.js`

Protected routes logic:
```javascript
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const requiresAuth = to.meta.requiresAuth !== false
  const guestOnly = to.meta.guestOnly === true

  // Redirect to login if not authenticated
  if (requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } 
  // Redirect to dashboard if already logged in
  else if (guestOnly && authStore.isAuthenticated) {
    next('/dashboard')
  } 
  else {
    next()
  }
})
```

**Route Metadata**:
- `requiresAuth: false` - Public route
- `requiresAuth: true` - Protected route (default)
- `guestOnly: true` - Only for non-authenticated users

---

## 🧪 Testing Authentication

### Test Registration
1. Go to `/register`
2. Enter email: `test@example.com`
3. Enter password: `password123`
4. Confirm password: `password123`
5. Click "Daftar"
6. Should see success message
7. Auto-redirect to `/login` after 2 seconds

### Test Login
1. Go to `/login`
2. Enter registered credentials
3. Click "Masuk"
4. Should redirect to `/dashboard`
5. Check localStorage for token

### Test Logout
1. While logged in, click "Keluar" in navbar
2. Should redirect to `/login`
3. Check localStorage (should be cleared)

### Test Route Guards
1. While logged out, try to access `/dashboard`
   - Should redirect to `/login`
2. While logged in, try to access `/login`
   - Should redirect to `/dashboard`

---

## 🔧 Backend Functions

### Main Functions

**`handleRegister(e)`**
- Validates email format
- Checks email uniqueness
- Validates password length
- Hashes password
- Adds user to sheet
- Returns success/error response

**`handleLogin(e)`**
- Normalizes email
- Finds user in sheet
- Checks active status
- Verifies password
- Generates token
- Stores token in cache
- Returns token + user info

**`hashPassword(password)`**
- Adds salt to password
- Computes SHA-256 hash
- Returns hex string

**`isValidEmail(email)`**
- Validates email format using regex
- Returns boolean

---

## 🚨 Common Issues & Solutions

### Issue: "Email sudah terdaftar"
**Solution**: Email exists in AUTH_USERS. Use different email or delete existing row.

### Issue: "Email atau password salah"
**Possible causes**:
1. Wrong credentials
2. Account not active (check `is_active` column)
3. Password hash mismatch (re-register if needed)

### Issue: Token not working
**Solutions**:
1. Check if token is being sent in request
2. Check CacheService in Apps Script
3. Token may have expired (24h limit)
4. Re-login to get new token

### Issue: Registration successful but can't login
**Solutions**:
1. Check if user was added to AUTH_USERS sheet
2. Verify `is_active` is TRUE
3. Check password hash format
4. Try re-registering with different email

---

## 🔐 Password Reset (Future Feature)

Currently not implemented. Planned features:
- Forgot password link
- Email verification
- Password reset token
- Temporary password generation

---

## 📝 Best Practices

### For Users
✅ Use strong passwords (8+ chars, mix of letters/numbers)  
✅ Don't share credentials  
✅ Logout when done  
✅ Use unique email per account  

### For Developers
✅ Never log passwords  
✅ Always hash before storing  
✅ Validate input on frontend AND backend  
✅ Use generic error messages  
✅ Implement rate limiting (future)  
✅ Monitor failed login attempts (future)  
✅ Regular security audits  

---

## 🔄 Upgrading Security

### Recommended Improvements
1. **Better Hashing**: Use bcrypt or scrypt instead of SHA-256
2. **Per-user Salt**: Generate unique salt for each user
3. **Rate Limiting**: Prevent brute force attacks
4. **2FA**: Two-factor authentication
5. **Email Verification**: Verify email on registration
6. **Password Reset**: Secure password recovery
7. **Session Management**: Multiple device support
8. **Audit Logs**: Track all auth events

---

## 📚 API Reference

### Authentication Endpoints

| Endpoint | Method | Parameters | Auth Required | Description |
|----------|--------|------------|---------------|-------------|
| `?action=register` | GET | email, password, role | No | Register new user |
| `?action=login` | GET | email, password | No | Login user |
| `?action=logout` | GET | token | Yes | Logout user |
| `?action=whoami` | GET | token | Yes | Get current user |

### Response Format

All endpoints return JSON with standard format:
```json
{
  "success": true|false,
  "message": "Human readable message",
  "data": { ... }, // Optional
  "error_code": "ERROR_CODE" // Optional
}
```

---

**Last Updated**: December 17, 2025  
**Version**: 1.1.0 (with registration support)
