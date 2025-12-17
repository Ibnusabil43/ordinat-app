# Ordinat API Reference

Complete API endpoint documentation for frontend integration.

## Base URL

```
https://script.google.com/macros/s/{DEPLOYMENT_ID}/exec
```

Replace `{DEPLOYMENT_ID}` with your actual deployment ID from Apps Script.

---

## Authentication Endpoints

### 1. Register

Create a new user account.

**Endpoint**: `POST /exec`

**Body**:
```json
{
  "action": "register",
  "email": "user@example.com",
  "password": "SecurePass123",
  "role": "tester",
  "admin_key": "YOUR_ADMIN_REGISTER_KEY"
}
```

**Parameters**:
- `action` (required): `"register"`
- `email` (required): Valid email address
- `password` (required): 6-100 characters
- `role` (optional): `"tester"` (default) or `"admin"`
- `admin_key` (required): Secret key from script properties

**Success Response** (200):
```json
{
  "success": true,
  "message": "Akun berhasil dibuat. Silakan login.",
  "data": {
    "email": "user@example.com",
    "role": "tester"
  }
}
```

**Error Responses**:
```json
// Missing fields
{
  "success": false,
  "message": "Email dan password harus diisi",
  "error_code": "INVALID_INPUT",
  "data": null
}

// Invalid email format
{
  "success": false,
  "message": "Format email tidak valid",
  "error_code": "INVALID_EMAIL",
  "data": null
}

// Duplicate email
{
  "success": false,
  "message": "Email sudah terdaftar",
  "error_code": "EMAIL_EXISTS",
  "data": null
}

// Missing admin key
{
  "success": false,
  "message": "Registrasi tidak diizinkan",
  "error_code": "UNAUTHORIZED",
  "data": null
}
```

---

### 2. Login

Authenticate and receive access token.

**Endpoint**: `POST /exec`

**Body**:
```json
{
  "action": "login",
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Parameters**:
- `action` (required): `"login"`
- `email` (required): Registered email
- `password` (required): User password

**Success Response** (200):
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "550e8400-e29b-41d4-a716-446655440000-abc123...",
    "email": "user@example.com",
    "role": "tester",
    "expires_at": 1734567890000,
    "expires_iso": "2025-12-18T12:30:00.000Z"
  }
}
```

**Token Format**:
- UUID + secure random string
- Valid for TOKEN_TTL_HOURS (default: 12 hours)
- Store in localStorage or secure cookie

**Error Responses**:
```json
// Wrong credentials
{
  "success": false,
  "message": "Email atau password salah",
  "error_code": "INVALID_CREDENTIALS",
  "data": null
}

// Account disabled
{
  "success": false,
  "message": "Akun tidak aktif",
  "error_code": "ACCOUNT_INACTIVE",
  "data": null
}

// Rate limit exceeded
{
  "success": false,
  "message": "Terlalu banyak percobaan, coba lagi nanti.",
  "error_code": "RATE_LIMIT",
  "data": null
}
```

---

### 3. Logout

Revoke access token.

**Endpoint**: `POST /exec`

**Body**:
```json
{
  "action": "logout",
  "token": "YOUR_ACCESS_TOKEN"
}
```

**Parameters**:
- `action` (required): `"logout"`
- `token` (required): Current access token

**Success Response** (200):
```json
{
  "success": true,
  "message": "Logout berhasil",
  "data": null
}
```

**Error Responses**:
```json
// Missing token
{
  "success": false,
  "message": "Token tidak ditemukan",
  "error_code": "MISSING_TOKEN",
  "data": null
}
```

---

### 4. Who Am I

Validate token and get current user info.

**Endpoint**: `GET /exec?action=whoami&token={TOKEN}`

**Query Parameters**:
- `action`: `whoami`
- `token`: Your access token

**Success Response** (200):
```json
{
  "success": true,
  "message": "Authenticated",
  "data": {
    "email": "user@example.com",
    "role": "tester",
    "expires_at": 1734567890000
  }
}
```

**Error Responses**:
```json
// Invalid or expired token
{
  "success": false,
  "message": "Token tidak valid atau expired",
  "error_code": "INVALID_TOKEN",
  "data": null
}
```

---

## Utility Endpoints

### 5. Ping

Health check endpoint.

**Endpoint**: `GET /exec?action=ping`

**Success Response** (200):
```json
{
  "success": true,
  "message": "API is running",
  "data": {
    "timestamp": "2025-12-17T10:30:00.000Z"
  }
}
```

---

## Protected Endpoints

All search endpoints require valid authentication token.

### 6. Search Participants

Search for participants by name.

**Endpoint**: `GET /exec?action=search&name={SEARCH_NAME}&token={TOKEN}`

**Query Parameters**:
- `action`: `search`
- `name`: Search query (participant name)
- `token`: Valid access token

**Success Response** (200):
```json
{
  "success": true,
  "participants": [
    {
      "nama": "John Doe",
      "kelas": "XII IPA 1",
      "submissions": [
        {
          "subtes": "IST Bagian 1",
          "timestamp": "2025-12-17T08:30:00.000Z"
        },
        {
          "subtes": "IST Bagian 2",
          "timestamp": "2025-12-17T09:15:00.000Z"
        }
      ]
    }
  ],
  "suggestions": [
    "John Doe",
    "John Smith"
  ]
}
```

**Error Responses**:
```json
// Missing token
{
  "success": false,
  "message": "Unauthorized - token required",
  "error_code": "UNAUTHORIZED",
  "data": null
}

// Invalid token
{
  "success": false,
  "message": "Unauthorized - invalid token",
  "error_code": "UNAUTHORIZED",
  "data": null
}
```

---

## Frontend Integration Examples

### Vue.js / Axios

```javascript
// auth.api.js
import axios from 'axios';

const API_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';

export const authApi = {
  async register(email, password, role, adminKey) {
    const response = await axios.post(API_URL, {
      action: 'register',
      email,
      password,
      role,
      admin_key: adminKey
    });
    return response.data;
  },

  async login(email, password) {
    const response = await axios.post(API_URL, {
      action: 'login',
      email,
      password
    });
    return response.data;
  },

  async logout(token) {
    const response = await axios.post(API_URL, {
      action: 'logout',
      token
    });
    return response.data;
  },

  async whoami(token) {
    const response = await axios.get(API_URL, {
      params: {
        action: 'whoami',
        token
      }
    });
    return response.data;
  }
};

// search.api.js
export const searchApi = {
  async searchParticipants(name, token) {
    const response = await axios.get(API_URL, {
      params: {
        action: 'search',
        name,
        token
      }
    });
    return response.data;
  }
};
```

### Vanilla JavaScript / Fetch

```javascript
// Register
async function register(email, password, adminKey) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'register',
      email: email,
      password: password,
      role: 'tester',
      admin_key: adminKey
    })
  });
  return await response.json();
}

// Login
async function login(email, password) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'login',
      email: email,
      password: password
    })
  });
  const data = await response.json();
  
  if (data.success) {
    // Store token
    localStorage.setItem('auth_token', data.data.token);
    localStorage.setItem('user_email', data.data.email);
    localStorage.setItem('user_role', data.data.role);
  }
  
  return data;
}

// Search (protected)
async function search(name) {
  const token = localStorage.getItem('auth_token');
  
  const response = await fetch(
    `${API_URL}?action=search&name=${encodeURIComponent(name)}&token=${token}`
  );
  
  const data = await response.json();
  
  if (data.error_code === 'UNAUTHORIZED' || data.error_code === 'INVALID_TOKEN') {
    // Redirect to login
    window.location.href = '/login';
  }
  
  return data;
}

// Logout
async function logout() {
  const token = localStorage.getItem('auth_token');
  
  await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'logout',
      token: token
    })
  });
  
  // Clear local storage
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user_email');
  localStorage.removeItem('user_role');
  
  // Redirect
  window.location.href = '/login';
}
```

---

## Rate Limiting

**Login Endpoint Only**

- **Window**: 5 minutes
- **Max Attempts**: 10 (configurable via `LOGIN_RATE_LIMIT_PER_5MIN`)
- **Tracked by**: Email address + IP address
- **Response**: `RATE_LIMIT` error code

**Example**:
```
Attempt 1-10: Normal processing
Attempt 11+: {"success": false, "error_code": "RATE_LIMIT", ...}
Wait 5 minutes to reset counter
```

---

## Error Handling Best Practices

```javascript
async function apiCall() {
  try {
    const response = await authApi.login(email, password);
    
    if (!response.success) {
      // Handle specific errors
      switch (response.error_code) {
        case 'INVALID_CREDENTIALS':
          showError('Email atau password salah');
          break;
        case 'RATE_LIMIT':
          showError('Terlalu banyak percobaan. Tunggu 5 menit.');
          break;
        case 'ACCOUNT_INACTIVE':
          showError('Akun Anda tidak aktif. Hubungi administrator.');
          break;
        default:
          showError(response.message || 'Terjadi kesalahan');
      }
      return;
    }
    
    // Success handling
    handleLoginSuccess(response.data);
    
  } catch (error) {
    // Network or parsing error
    console.error('API Error:', error);
    showError('Koneksi bermasalah. Coba lagi.');
  }
}
```

---

## Token Management

### Storage
```javascript
// Store after login
localStorage.setItem('auth_token', token);
localStorage.setItem('token_expiry', expiresAt);

// Retrieve for requests
const token = localStorage.getItem('auth_token');
```

### Expiry Check
```javascript
function isTokenExpired() {
  const expiry = parseInt(localStorage.getItem('token_expiry'));
  return Date.now() > expiry;
}

// Before making request
if (isTokenExpired()) {
  redirectToLogin();
}
```

### Auto-refresh Page on Token Expiry
```javascript
// In main App component
setInterval(() => {
  if (isTokenExpired()) {
    alert('Sesi Anda telah berakhir. Silakan login kembali.');
    logout();
  }
}, 60000); // Check every minute
```

---

## CORS Configuration

Apps Script automatically handles CORS. No additional configuration needed.

**Note**: When testing locally, you may encounter CORS issues. Use:
- Browser CORS extension (dev only)
- Proxy server
- Test directly in production environment

---

## Testing with cURL

```bash
# Ping
curl "https://script.google.com/macros/s/YOUR_ID/exec?action=ping"

# Register
curl -X POST "https://script.google.com/macros/s/YOUR_ID/exec" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "register",
    "email": "test@example.com",
    "password": "Test123456",
    "role": "tester",
    "admin_key": "YOUR_ADMIN_KEY"
  }'

# Login
curl -X POST "https://script.google.com/macros/s/YOUR_ID/exec" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "login",
    "email": "test@example.com",
    "password": "Test123456"
  }'

# Search (replace TOKEN)
curl "https://script.google.com/macros/s/YOUR_ID/exec?action=search&name=john&token=YOUR_TOKEN"
```

---

## Status Codes

Apps Script Web Apps always return HTTP 200. Check `success` field in JSON response.

```javascript
if (response.success) {
  // Operation succeeded
} else {
  // Operation failed, check error_code
}
```

---

## Support

For API issues:
1. Check AUTH_LOGS sheet in Google Sheets
2. Review Apps Script execution logs
3. Verify token validity with `whoami` endpoint
4. Test with cURL to isolate frontend issues
