/**
 * Mock API Server for Testing
 * Run with: node mock-server.js
 * This simulates the Google Apps Script backend locally
 */

import http from 'http';
import url from 'url';

// In-memory storage
const users = new Map();
const tokens = new Map();

// Helper to parse JSON body
function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        resolve(JSON.parse(body));
      } catch {
        resolve({});
      }
    });
  });
}

// JSON Response
function jsonResponse(res, data, status = 200) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

// Generate token
function generateToken() {
  return 'mock-token-' + Math.random().toString(36).substring(2);
}

const server = http.createServer(async (req, res) => {
  console.log(`${new Date().toLocaleTimeString()} ${req.method} ${req.url}`);
  
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const action = parsedUrl.query.action;

  // GET requests
  if (req.method === 'GET') {
    if (action === 'ping') {
      return jsonResponse(res, {
        success: true,
        message: 'Mock API is running',
        data: { timestamp: new Date().toISOString() }
      });
    }

    if (action === 'whoami') {
      const token = parsedUrl.query.token;
      const tokenData = tokens.get(token);
      
      if (!tokenData) {
        return jsonResponse(res, {
          success: false,
          message: 'Token tidak valid',
          error_code: 'INVALID_TOKEN'
        }, 401);
      }

      return jsonResponse(res, {
        success: true,
        message: 'Authenticated',
        data: tokenData
      });
    }

    if (action === 'search') {
      const token = parsedUrl.query.token;
      const tokenData = tokens.get(token);
      
      if (!tokenData) {
        return jsonResponse(res, {
          success: false,
          message: 'Unauthorized',
          error_code: 'UNAUTHORIZED'
        }, 401);
      }

      return jsonResponse(res, {
        success: true,
        participants: [],
        suggestions: []
      });
    }
  }

  // POST requests
  if (req.method === 'POST') {
    const body = await parseBody(req);

    // Register
    if (body.action === 'register') {
      const { email, password, role, admin_key } = body;

      if (!email || !password) {
        return jsonResponse(res, {
          success: false,
          message: 'Email dan password harus diisi',
          error_code: 'INVALID_INPUT'
        }, 400);
      }

      if (users.has(email.toLowerCase())) {
        return jsonResponse(res, {
          success: false,
          message: 'Email sudah terdaftar',
          error_code: 'EMAIL_EXISTS'
        }, 400);
      }

      users.set(email.toLowerCase(), {
        email: email.toLowerCase(),
        password,
        role: role || 'tester'
      });

      console.log(`✅ User registered: ${email} (${role || 'tester'})`);

      return jsonResponse(res, {
        success: true,
        message: 'Akun berhasil dibuat. Silakan login.',
        data: {
          email: email.toLowerCase(),
          role: role || 'tester'
        }
      });
    }

    // Login
    if (body.action === 'login') {
      const { email, password } = body;

      if (!email || !password) {
        return jsonResponse(res, {
          success: false,
          message: 'Email dan password harus diisi',
          error_code: 'INVALID_INPUT'
        }, 400);
      }

      const user = users.get(email.toLowerCase());

      if (!user || user.password !== password) {
        return jsonResponse(res, {
          success: false,
          message: 'Email atau password salah',
          error_code: 'INVALID_CREDENTIALS'
        }, 401);
      }

      const token = generateToken();
      const expiresAt = Date.now() + (12 * 60 * 60 * 1000); // 12 hours

      tokens.set(token, {
        email: user.email,
        role: user.role,
        expires_at: expiresAt
      });

      console.log(`✅ User logged in: ${email}`);

      return jsonResponse(res, {
        success: true,
        message: 'Login berhasil',
        data: {
          token,
          email: user.email,
          role: user.role,
          expires_at: expiresAt,
          expires_iso: new Date(expiresAt).toISOString()
        }
      });
    }

    // Logout
    if (body.action === 'logout') {
      const { token } = body;
      
      if (token && tokens.has(token)) {
        const tokenData = tokens.get(token);
        tokens.delete(token);
        console.log(`✅ User logged out: ${tokenData.email}`);
      }

      return jsonResponse(res, {
        success: true,
        message: 'Logout berhasil'
      });
    }
  }

  // Default 404
  jsonResponse(res, {
    success: false,
    message: 'Endpoint not found'
  }, 404);
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log('');
  console.log('🚀 Mock API Server Running');
  console.log(`📡 http://localhost:${PORT}`);
  console.log('');
  console.log('Available endpoints:');
  console.log('  GET  /?action=ping');
  console.log('  POST / (action=register)');
  console.log('  POST / (action=login)');
  console.log('  POST / (action=logout)');
  console.log('  GET  /?action=whoami&token=xxx');
  console.log('  GET  /?action=search&token=xxx&name=xxx');
  console.log('');
  console.log('Press Ctrl+C to stop');
  console.log('');
});
