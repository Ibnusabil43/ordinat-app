/**
 * ORDINAT APP - Google Apps Script Backend
 * Backend API for psychotest result verification system
 * 
 * SETUP INSTRUCTIONS:
 * 
 * 1. Set Script Properties (File > Project properties > Script properties):
 *    - SPREADSHEET_ID: Your Google Sheet ID
 *    - PASSWORD_SALT: Random secret string (e.g., "your-random-salt-xyz-2025")
 *    - TOKEN_TTL_HOURS: 12 (token expiry hours)
 *    - LOGIN_RATE_LIMIT_PER_5MIN: 10
 *    - ALLOW_PUBLIC_REGISTER: false
 *    - ADMIN_REGISTER_KEY: Secret key for admin/tester registration
 * 
 * 2. Deploy as Web App:
 *    - Click Deploy > New deployment
 *    - Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone (for external frontend access)
 *    - Deploy and copy the web app URL
 * 
 * 3. Required Sheets (auto-created on first run):
 *    - AUTH_USERS
 *    - AUTH_TOKENS
 *    - AUTH_LOGS
 * 
 * 4. Test endpoints:
 *    - GET ?action=ping
 *    - POST action=register (requires ADMIN_REGISTER_KEY)
 *    - POST action=login
 *    - POST action=logout
 *    - GET ?action=whoami (with Bearer token)
 * 
 * ============================================================
 */

// ============================================================
// LEGACY CONSTANTS (for backward compatibility with search)
// ============================================================

const CACHE_EXPIRY_SECONDS = 10;
const MAX_RESULTS = 20;

// ============================================================
// MAIN ROUTER
// ============================================================

function doGet(e) {
  try {
    const action = e.parameter.action || 'ping';
    
    switch(action) {
      case 'ping':
        return jsonResponse(true, { timestamp: nowIso() }, 'API is running');
      
      case 'whoami':
        return handleWhoAmI(e);
      
      case 'search':
        return handleSearch(e);
      
      default:
        return jsonResponse(false, null, 'Invalid action', 'INVALID_ACTION');
    }
  } catch (error) {
    Logger.log('doGet error: ' + error.toString());
    return jsonResponse(false, null, 'Internal server error', 'SERVER_ERROR');
  }
}

function doPost(e) {
  try {
    const body = readJsonBody(e);
    const action = body.action || e.parameter.action;
    
    if (!action) {
      return jsonResponse(false, null, 'Missing action parameter', 'MISSING_ACTION');
    }
    
    switch(action) {
      case 'register':
        return handleRegister(e, body);
      
      case 'login':
        return handleLogin(e, body);
      
      case 'logout':
        return handleLogout(e, body);
      
      default:
        return jsonResponse(false, null, 'Invalid action', 'INVALID_ACTION');
    }
  } catch (error) {
    Logger.log('doPost error: ' + error.toString());
    return jsonResponse(false, null, 'Internal server error', 'SERVER_ERROR');
  }
}

// ============================================================
// ENDPOINT HANDLERS
// ============================================================

function handleRegister(e, body) {
  ensureSheetsExist();
  
  const { email, password, role, admin_key } = body;
  const adminKeyHeader = e.parameter.admin_key || body.admin_key;
  
  // Validate required fields
  if (!email || !password) {
    return jsonResponse(false, null, 'Email dan password harus diisi', 'INVALID_INPUT');
  }
  
  // Validate email format
  if (!isValidEmail(email)) {
    return jsonResponse(false, null, 'Format email tidak valid', 'INVALID_EMAIL');
  }
  
  // Validate password length
  if (password.length < 6 || password.length > 100) {
    return jsonResponse(false, null, 'Password harus 6-100 karakter', 'INVALID_PASSWORD');
  }
  
  // Check registration mode
  const props = PropertiesService.getScriptProperties();
  const allowPublicRegister = props.getProperty('ALLOW_PUBLIC_REGISTER') === 'true';
  const requiredAdminKey = props.getProperty('ADMIN_REGISTER_KEY');
  
  const normalizedEmail = normalizeEmail(email);
  const requestedRole = role || 'tester';
  
  // Authorization check
  if (!allowPublicRegister) {
    // Require admin key for all registrations
    if (adminKeyHeader !== requiredAdminKey) {
      logAuthEvent(normalizedEmail, 'register_fail', 'Missing or invalid admin key');
      return jsonResponse(false, null, 'Registrasi tidak diizinkan', 'UNAUTHORIZED');
    }
  } else {
    // Public register allowed, but admin role requires key
    if (requestedRole === 'admin' && adminKeyHeader !== requiredAdminKey) {
      return jsonResponse(false, null, 'Tidak dapat membuat akun admin', 'UNAUTHORIZED');
    }
  }
  
  // Validate role
  if (requestedRole !== 'tester' && requestedRole !== 'admin') {
    return jsonResponse(false, null, 'Role tidak valid', 'INVALID_ROLE');
  }
  
  // Check if user already exists
  const existingUser = findUserByEmail(normalizedEmail);
  if (existingUser) {
    logAuthEvent(normalizedEmail, 'register_fail', 'Duplicate email');
    return jsonResponse(false, null, 'Email sudah terdaftar', 'EMAIL_EXISTS');
  }
  
  // Hash password and create user
  const passwordHash = hashPassword(password);
  const user = {
    email: normalizedEmail,
    password_hash: passwordHash,
    role: requestedRole,
    is_active: true,
    created_at: nowIso(),
    last_login_at: ''
  };
  
  insertUser(user);
  logAuthEvent(normalizedEmail, 'register', 'User created: ' + requestedRole);
  
  return jsonResponse(true, { email: normalizedEmail, role: requestedRole }, 'Akun berhasil dibuat. Silakan login.');
}

function handleLogin(e, body) {
  ensureSheetsExist();
  
  const { email, password } = body;
  
  // Validate required fields
  if (!email || !password) {
    return jsonResponse(false, null, 'Email dan password harus diisi', 'INVALID_INPUT');
  }
  
  const normalizedEmail = normalizeEmail(email);
  const clientIp = getClientIp(e);
  
  // Rate limiting check
  const rateLimitResult = rateLimitCheck(normalizedEmail, clientIp);
  if (!rateLimitResult.allowed) {
    logAuthEvent(normalizedEmail, 'login_fail', 'Rate limit exceeded');
    return jsonResponse(false, null, 'Terlalu banyak percobaan, coba lagi nanti.', 'RATE_LIMIT');
  }
  
  // Find user
  const user = findUserByEmail(normalizedEmail);
  if (!user) {
    logAuthEvent(normalizedEmail, 'login_fail', 'User not found');
    return jsonResponse(false, null, 'Email atau password salah', 'INVALID_CREDENTIALS');
  }
  
  // Check if active
  if (!user.is_active) {
    logAuthEvent(normalizedEmail, 'login_fail', 'Account inactive');
    return jsonResponse(false, null, 'Akun tidak aktif', 'ACCOUNT_INACTIVE');
  }
  
  // Verify password
  const passwordHash = hashPassword(password);
  if (passwordHash !== user.password_hash) {
    logAuthEvent(normalizedEmail, 'login_fail', 'Wrong password');
    return jsonResponse(false, null, 'Email atau password salah', 'INVALID_CREDENTIALS');
  }
  
  // Generate token
  const token = generateToken();
  const props = PropertiesService.getScriptProperties();
  const ttlHours = parseInt(props.getProperty('TOKEN_TTL_HOURS') || '12');
  const expiresAt = nowMs() + (ttlHours * 60 * 60 * 1000);
  
  const tokenRecord = {
    token: token,
    email: normalizedEmail,
    role: user.role,
    expires_at: expiresAt,
    created_at: nowIso(),
    revoked: false
  };
  
  storeToken(tokenRecord);
  updateLastLogin(normalizedEmail);
  logAuthEvent(normalizedEmail, 'login_success', 'Token issued');
  
  return jsonResponse(true, {
    token: token,
    email: normalizedEmail,
    role: user.role,
    expires_at: expiresAt,
    expires_iso: new Date(expiresAt).toISOString()
  }, 'Login berhasil');
}

function handleLogout(e, body) {
  const token = getAuthHeaderToken(e) || body.token;
  
  if (!token) {
    return jsonResponse(false, null, 'Token tidak ditemukan', 'MISSING_TOKEN');
  }
  
  const tokenData = validateToken(token);
  if (!tokenData) {
    return jsonResponse(false, null, 'Token tidak valid', 'INVALID_TOKEN');
  }
  
  revokeToken(token);
  logAuthEvent(tokenData.email, 'logout', 'Token revoked');
  
  return jsonResponse(true, null, 'Logout berhasil');
}

function handleWhoAmI(e) {
  const token = getAuthHeaderToken(e) || e.parameter.token;
  
  if (!token) {
    return jsonResponse(false, null, 'Token tidak ditemukan', 'MISSING_TOKEN');
  }
  
  const tokenData = validateToken(token);
  if (!tokenData) {
    return jsonResponse(false, null, 'Token tidak valid atau expired', 'INVALID_TOKEN');
  }
  
  return jsonResponse(true, {
    email: tokenData.email,
    role: tokenData.role,
    expires_at: tokenData.expires_at
  }, 'Authenticated');
}

// ============================================================
// SEARCH HANDLER (Legacy - kept for compatibility)
// ============================================================

/**
 * Handle search request
 */
function handleSearch(e) {
  const token = getAuthHeaderToken(e) || e.parameter.token;
  
  if (!token) {
    return jsonResponse(false, null, 'Unauthorized - token required', 'UNAUTHORIZED');
  }
  
  const tokenData = validateToken(token);
  if (!tokenData) {
    return jsonResponse(false, null, 'Unauthorized - invalid token', 'UNAUTHORIZED');
  }
  
  const name = e.parameter.name;
  
  if (!name || name.trim().length === 0) {
    return jsonResponse(true, { participants: [], suggestions: [] }, 'Empty search');
  }
  
  try {
    // Check cache first
    const cache = CacheService.getScriptCache();
    const cacheKey = 'search_' + normalizeName(name);
    const cached = cache.get(cacheKey);
    
    if (cached) {
      return ContentService.createTextOutput(cached)
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Perform search
    const results = searchParticipants(name);
    
    // Cache results
    const resultJson = JSON.stringify(results);
    cache.put(cacheKey, resultJson, CACHE_EXPIRY_SECONDS);
    
    return ContentService.createTextOutput(resultJson)
      .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return jsonResponse(false, null, 'Search error: ' + error.message, 'SEARCH_ERROR');
  }
}

/**
 * Search participants across all sheets
 */
function searchParticipants(searchName) {
  const props = PropertiesService.getScriptProperties();
  const spreadsheetId = props.getProperty('SPREADSHEET_ID');
  const ss = SpreadsheetApp.openById(spreadsheetId);
  const sheets = ss.getSheets();
  const normalizedSearch = normalizeName(searchName);
  
  const participantsMap = {};
  const suggestionsSet = new Set();
  let resultsCount = 0;
  
  // Scan all sheets except AUTH sheets
  for (let i = 0; i < sheets.length; i++) {
    const sheet = sheets[i];
    const sheetName = sheet.getName();
    
    // Skip auth sheets
    if (sheetName.startsWith('AUTH_')) {
      continue;
    }
    
    const data = sheet.getDataRange().getValues();
    
    if (data.length < 2) {
      continue; // No data rows
    }
    
    const headers = data[0];
    
    // Find column indices (case-insensitive)
    let namaCol = -1;
    let kelasCol = -1;
    let timestampCol = -1;
    
    for (let h = 0; h < headers.length; h++) {
      const header = headers[h].toString().toLowerCase();
      if (header.includes('nama')) namaCol = h;
      if (header.includes('kelas')) kelasCol = h;
      if (header.includes('timestamp') || header.includes('waktu')) timestampCol = h;
    }
    
    if (namaCol === -1) {
      continue; // No name column found
    }
    
    // Search rows
    for (let r = 1; r < data.length; r++) {
      const row = data[r];
      const nama = row[namaCol] ? row[namaCol].toString() : '';
      const normalizedNama = normalizeName(nama);
      
      // Check if name matches search
      if (normalizedNama.includes(normalizedSearch)) {
        const kelas = kelasCol !== -1 ? (row[kelasCol] || '') : '';
        const timestamp = timestampCol !== -1 ? row[timestampCol] : new Date();
        
        // Create unique key for participant
        const key = normalizedNama + '_' + normalizeName(kelas.toString());
        
        // Initialize participant if not exists
        if (!participantsMap[key]) {
          participantsMap[key] = {
            nama: nama,
            kelas: kelas.toString(),
            submissions: []
          };
        }
        
        // Add submission
        participantsMap[key].submissions.push({
          subtes: sheetName,
          timestamp: formatTimestamp(timestamp)
        });
        
        // Add to suggestions
        suggestionsSet.add(nama);
        
        resultsCount++;
        
        // Stop if too many results
        if (resultsCount >= MAX_RESULTS * 10) {
          break;
        }
      }
    }
    
    if (resultsCount >= MAX_RESULTS * 10) {
      break;
    }
  }
  
  // Convert map to array
  const participants = Object.values(participantsMap).slice(0, MAX_RESULTS);
  const suggestions = Array.from(suggestionsSet).slice(0, 5);
  
  return {
    success: true,
    participants: participants,
    suggestions: suggestions
  };
}

// ============================================================
// HELPER FUNCTIONS - RESPONSE & PARSING
// ============================================================

function jsonResponse(success, data, message, error_code) {
  const response = {
    success: success,
    message: message || null,
    data: data || null
  };
  
  if (error_code) {
    response.error_code = error_code;
  }
  
  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

function readJsonBody(e) {
  try {
    if (e.postData && e.postData.contents) {
      return JSON.parse(e.postData.contents);
    }
    return {};
  } catch (error) {
    Logger.log('JSON parse error: ' + error.toString());
    return {};
  }
}

function getAuthHeaderToken(e) {
  try {
    const authHeader = e.parameter.authorization || e.parameters?.authorization?.[0];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    return null;
  } catch (error) {
    return null;
  }
}

function getClientIp(e) {
  try {
    return e.parameter['X-Forwarded-For'] || e.parameter.remoteAddr || 'unknown';
  } catch (error) {
    return 'unknown';
  }
}

// ============================================================
// HELPER FUNCTIONS - VALIDATION & CRYPTO
// ============================================================

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 255;
}

function hashPassword(password) {
  const props = PropertiesService.getScriptProperties();
  const salt = props.getProperty('PASSWORD_SALT') || 'default-salt-CHANGE-THIS';
  const combined = password + ':' + salt;
  
  return Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    combined,
    Utilities.Charset.UTF_8
  ).map(function(byte) {
    return ('0' + (byte & 0xFF).toString(16)).slice(-2);
  }).join('');
}

function generateToken() {
  const uuid = Utilities.getUuid();
  const random = Utilities.base64Encode(
    Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      uuid + nowMs().toString() + Math.random().toString(),
      Utilities.Charset.UTF_8
    )
  );
  return uuid + '-' + random.substring(0, 32);
}

function nowIso() {
  return new Date().toISOString();
}

function nowMs() {
  return new Date().getTime();
}

// ============================================================
// HELPER FUNCTIONS - DATA ACCESS
// ============================================================

function getSpreadsheet() {
  const props = PropertiesService.getScriptProperties();
  const spreadsheetId = props.getProperty('SPREADSHEET_ID');
  
  if (!spreadsheetId) {
    throw new Error('SPREADSHEET_ID not configured in script properties');
  }
  
  return SpreadsheetApp.openById(spreadsheetId);
}

function ensureSheetsExist() {
  const ss = getSpreadsheet();
  
  // AUTH_USERS sheet
  let usersSheet = ss.getSheetByName('AUTH_USERS');
  if (!usersSheet) {
    usersSheet = ss.insertSheet('AUTH_USERS');
    usersSheet.getRange('A1:F1').setValues([[
      'email', 'password_hash', 'role', 'is_active', 'created_at', 'last_login_at'
    ]]);
    usersSheet.getRange('A1:F1').setFontWeight('bold');
  }
  
  // AUTH_TOKENS sheet
  let tokensSheet = ss.getSheetByName('AUTH_TOKENS');
  if (!tokensSheet) {
    tokensSheet = ss.insertSheet('AUTH_TOKENS');
    tokensSheet.getRange('A1:F1').setValues([[
      'token', 'email', 'role', 'expires_at', 'created_at', 'revoked'
    ]]);
    tokensSheet.getRange('A1:F1').setFontWeight('bold');
  }
  
  // AUTH_LOGS sheet
  let logsSheet = ss.getSheetByName('AUTH_LOGS');
  if (!logsSheet) {
    logsSheet = ss.insertSheet('AUTH_LOGS');
    logsSheet.getRange('A1:D1').setValues([[
      'timestamp', 'email', 'action', 'note'
    ]]);
    logsSheet.getRange('A1:D1').setFontWeight('bold');
  }
}

function findUserByEmail(email) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName('AUTH_USERS');
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === email) {
      return {
        email: data[i][0],
        password_hash: data[i][1],
        role: data[i][2],
        is_active: data[i][3],
        created_at: data[i][4],
        last_login_at: data[i][5]
      };
    }
  }
  
  return null;
}

function insertUser(user) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName('AUTH_USERS');
  
  sheet.appendRow([
    user.email,
    user.password_hash,
    user.role,
    user.is_active,
    user.created_at,
    user.last_login_at
  ]);
}

function updateLastLogin(email) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName('AUTH_USERS');
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === email) {
      sheet.getRange(i + 1, 6).setValue(nowIso());
      return;
    }
  }
}

function storeToken(tokenRecord) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName('AUTH_TOKENS');
  
  sheet.appendRow([
    tokenRecord.token,
    tokenRecord.email,
    tokenRecord.role,
    tokenRecord.expires_at,
    tokenRecord.created_at,
    tokenRecord.revoked
  ]);
  
  // Also store in cache for faster access
  const cache = CacheService.getScriptCache();
  const ttlSeconds = Math.floor((tokenRecord.expires_at - nowMs()) / 1000);
  if (ttlSeconds > 0) {
    cache.put('token:' + tokenRecord.token, JSON.stringify(tokenRecord), ttlSeconds);
  }
}

function validateToken(token) {
  // Try cache first
  const cache = CacheService.getScriptCache();
  const cached = cache.get('token:' + token);
  
  if (cached) {
    const tokenData = JSON.parse(cached);
    if (tokenData.expires_at > nowMs() && !tokenData.revoked) {
      return tokenData;
    }
  }
  
  // Fallback to sheet
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName('AUTH_TOKENS');
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === token) {
      const tokenData = {
        token: data[i][0],
        email: data[i][1],
        role: data[i][2],
        expires_at: data[i][3],
        created_at: data[i][4],
        revoked: data[i][5]
      };
      
      // Check validity
      if (tokenData.revoked || tokenData.expires_at <= nowMs()) {
        return null;
      }
      
      // Update cache
      const ttlSeconds = Math.floor((tokenData.expires_at - nowMs()) / 1000);
      if (ttlSeconds > 0) {
        cache.put('token:' + token, JSON.stringify(tokenData), ttlSeconds);
      }
      
      return tokenData;
    }
  }
  
  return null;
}

function revokeToken(token) {
  // Remove from cache
  const cache = CacheService.getScriptCache();
  cache.remove('token:' + token);
  
  // Mark as revoked in sheet
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName('AUTH_TOKENS');
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === token) {
      sheet.getRange(i + 1, 6).setValue(true);
      return;
    }
  }
}

function logAuthEvent(email, action, note) {
  try {
    const ss = getSpreadsheet();
    const sheet = ss.getSheetByName('AUTH_LOGS');
    
    sheet.appendRow([
      nowIso(),
      email,
      action,
      note || ''
    ]);
  } catch (error) {
    Logger.log('Failed to log auth event: ' + error.toString());
  }
}

// ============================================================
// HELPER FUNCTIONS - RATE LIMITING
// ============================================================

function rateLimitCheck(email, ip) {
  const props = PropertiesService.getScriptProperties();
  const maxAttempts = parseInt(props.getProperty('LOGIN_RATE_LIMIT_PER_5MIN') || '10');
  const windowSeconds = 300; // 5 minutes
  
  const cache = CacheService.getScriptCache();
  const emailKey = 'rl:login:' + email;
  const ipKey = 'rl:ip:' + ip;
  
  // Check email rate limit
  const emailCount = parseInt(cache.get(emailKey) || '0');
  if (emailCount >= maxAttempts) {
    return { allowed: false, reason: 'email_limit' };
  }
  
  // Check IP rate limit
  const ipCount = parseInt(cache.get(ipKey) || '0');
  if (ipCount >= maxAttempts) {
    return { allowed: false, reason: 'ip_limit' };
  }
  
  // Increment counters
  cache.put(emailKey, (emailCount + 1).toString(), windowSeconds);
  cache.put(ipKey, (ipCount + 1).toString(), windowSeconds);
  
  return { allowed: true };
}

// ============================================================
// UTILITY FUNCTION FOR PROTECTED ENDPOINTS
// ============================================================

/**
 * Use this function to protect any endpoint that requires authentication
 * 
 * Example usage:
 * function handleProtectedEndpoint(e) {
 *   const authResult = requireAuth(e);
 *   if (!authResult.success) {
 *     return authResult.response;
 *   }
 *   
 *   const user = authResult.user;
 *   // ... your protected logic here
 *   return jsonResponse(true, { data: 'something' }, 'Success');
 * }
 */
function requireAuth(e, requiredRole) {
  const token = getAuthHeaderToken(e) || e.parameter.token;
  
  if (!token) {
    return {
      success: false,
      response: jsonResponse(false, null, 'Unauthorized - token required', 'UNAUTHORIZED')
    };
  }
  
  const tokenData = validateToken(token);
  if (!tokenData) {
    return {
      success: false,
      response: jsonResponse(false, null, 'Unauthorized - invalid token', 'UNAUTHORIZED')
    };
  }
  
  // Check role if specified
  if (requiredRole && tokenData.role !== requiredRole && tokenData.role !== 'admin') {
    return {
      success: false,
      response: jsonResponse(false, null, 'Forbidden - insufficient permissions', 'FORBIDDEN')
    };
  }
  
  return {
    success: true,
    user: tokenData
  };
}

// ============================================================
// LEGACY UTILITY FUNCTIONS (for search compatibility)
// ============================================================

/**
 * Normalize name for comparison
 */
function normalizeName(name) {
  return name.toString().toLowerCase().trim();
}

/**
 * Format timestamp to ISO string
 */
function formatTimestamp(timestamp) {
  if (timestamp instanceof Date) {
    return timestamp.toISOString();
  }
  
  try {
    return new Date(timestamp).toISOString();
  } catch (error) {
    return new Date().toISOString();
  }
}

// ============================================================
// ADMIN UTILITIES (For Setup & Testing)
// ============================================================

/**
 * Initialize all required sheets
 * Run this function once in Apps Script editor
 */
function initializeAuthSystem() {
  try {
    ensureSheetsExist();
    Logger.log('✅ Auth system initialized successfully');
    Logger.log('Sheets created: AUTH_USERS, AUTH_TOKENS, AUTH_LOGS');
    Logger.log('');
    Logger.log('Next steps:');
    Logger.log('1. Set script properties (SPREADSHEET_ID, PASSWORD_SALT, etc.)');
    Logger.log('2. Deploy as web app');
    Logger.log('3. Use createFirstAdmin() to create your first admin user');
  } catch (error) {
    Logger.log('❌ Error: ' + error.toString());
  }
}

/**
 * Create the first admin user
 * Modify email and password, then run this function
 */
function createFirstAdmin() {
  const email = 'admin@ordinat.app';
  const password = 'AdminPassword123'; // CHANGE THIS
  const role = 'admin';
  
  try {
    ensureSheetsExist();
    
    // Check if user exists
    const existing = findUserByEmail(normalizeEmail(email));
    if (existing) {
      Logger.log('❌ User already exists: ' + email);
      return;
    }
    
    const user = {
      email: normalizeEmail(email),
      password_hash: hashPassword(password),
      role: role,
      is_active: true,
      created_at: nowIso(),
      last_login_at: ''
    };
    
    insertUser(user);
    logAuthEvent(user.email, 'register', 'First admin created manually');
    
    Logger.log('✅ Admin user created successfully');
    Logger.log('Email: ' + email);
    Logger.log('Password: ' + password);
    Logger.log('');
    Logger.log('⚠️ IMPORTANT: Change the password after first login!');
  } catch (error) {
    Logger.log('❌ Error: ' + error.toString());
  }
}

/**
 * Test password hashing
 * Run this to verify your password hash
 */
function testPasswordHash() {
  const password = 'test123';
  const hash = hashPassword(password);
  Logger.log('Password: ' + password);
  Logger.log('Hash: ' + hash);
  Logger.log('');
  Logger.log('Verify: ' + (hashPassword(password) === hash ? '✅ Match' : '❌ No match'));
}

/**
 * View current script properties (for debugging)
 */
function viewScriptProperties() {
  const props = PropertiesService.getScriptProperties();
  const allProps = props.getProperties();
  
  Logger.log('=== Script Properties ===');
  for (const key in allProps) {
    if (key === 'PASSWORD_SALT' || key === 'ADMIN_REGISTER_KEY') {
      Logger.log(key + ': *** (hidden)');
    } else {
      Logger.log(key + ': ' + allProps[key]);
    }
  }
}

/**
 * Clear all tokens (emergency logout all users)
 */
function clearAllTokens() {
  try {
    const ss = getSpreadsheet();
    const sheet = ss.getSheetByName('AUTH_TOKENS');
    
    if (!sheet) {
      Logger.log('AUTH_TOKENS sheet not found');
      return;
    }
    
    const data = sheet.getDataRange().getValues();
    
    // Mark all as revoked
    for (let i = 1; i < data.length; i++) {
      sheet.getRange(i + 1, 6).setValue(true);
    }
    
    // Clear cache
    const cache = CacheService.getScriptCache();
    cache.removeAll(['token:']);
    
    Logger.log('✅ All tokens revoked (' + (data.length - 1) + ' tokens)');
  } catch (error) {
    Logger.log('❌ Error: ' + error.toString());
  }
}

/**
 * List all users (for debugging)
 */
function listAllUsers() {
  try {
    const ss = getSpreadsheet();
    const sheet = ss.getSheetByName('AUTH_USERS');
    const data = sheet.getDataRange().getValues();
    
    Logger.log('=== All Users ===');
    Logger.log('Total: ' + (data.length - 1) + ' users');
    Logger.log('');
    
    for (let i = 1; i < data.length; i++) {
      Logger.log((i) + '. ' + data[i][0] + ' (' + data[i][2] + ') - ' + 
                 (data[i][3] ? 'Active' : 'Inactive'));
    }
  } catch (error) {
    Logger.log('❌ Error: ' + error.toString());
  }
}
