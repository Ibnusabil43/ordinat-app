/**
 * Ordinat Backend API - Test Suite
 * 
 * Run these tests manually via Apps Script editor or use external testing tools
 */

// ============================================================
// CONFIGURATION
// ============================================================

// Replace with your actual deployment URL
const TEST_API_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';

// Test user credentials
const TEST_ADMIN = {
  email: 'admin@ordinat.test',
  password: 'AdminPass123',
  role: 'admin'
};

const TEST_TESTER = {
  email: 'tester@ordinat.test',
  password: 'TesterPass123',
  role: 'tester'
};

// Get this from script properties
const ADMIN_KEY = PropertiesService.getScriptProperties().getProperty('ADMIN_REGISTER_KEY');

// ============================================================
// TEST UTILITY FUNCTIONS
// ============================================================

function log(message, type = 'INFO') {
  const prefix = type === 'PASS' ? '✅' : type === 'FAIL' ? '❌' : 'ℹ️';
  Logger.log(`${prefix} ${message}`);
}

function assert(condition, message) {
  if (condition) {
    log(message, 'PASS');
    return true;
  } else {
    log(message, 'FAIL');
    return false;
  }
}

// ============================================================
// TEST CASES
// ============================================================

/**
 * Test 1: Ping endpoint
 */
function test1_ping() {
  log('=== Test 1: Ping Endpoint ===');
  
  const response = UrlFetchApp.fetch(TEST_API_URL + '?action=ping');
  const data = JSON.parse(response.getContentText());
  
  assert(data.success === true, 'Ping returns success');
  assert(data.data.timestamp !== undefined, 'Ping returns timestamp');
  
  Logger.log('Response: ' + JSON.stringify(data));
}

/**
 * Test 2: Register without admin key (should fail)
 */
function test2_registerNoKey() {
  log('=== Test 2: Register Without Admin Key ===');
  
  try {
    const response = UrlFetchApp.fetch(TEST_API_URL, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        action: 'register',
        email: TEST_TESTER.email,
        password: TEST_TESTER.password,
        role: TEST_TESTER.role
      }),
      muteHttpExceptions: true
    });
    
    const data = JSON.parse(response.getContentText());
    
    assert(data.success === false, 'Registration fails without admin key');
    assert(data.error_code === 'UNAUTHORIZED', 'Returns UNAUTHORIZED error');
    
    Logger.log('Response: ' + JSON.stringify(data));
  } catch (error) {
    log('Test error: ' + error.toString(), 'FAIL');
  }
}

/**
 * Test 3: Register with admin key (should succeed)
 */
function test3_registerWithKey() {
  log('=== Test 3: Register With Admin Key ===');
  
  try {
    const response = UrlFetchApp.fetch(TEST_API_URL, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        action: 'register',
        email: TEST_TESTER.email,
        password: TEST_TESTER.password,
        role: TEST_TESTER.role,
        admin_key: ADMIN_KEY
      }),
      muteHttpExceptions: true
    });
    
    const data = JSON.parse(response.getContentText());
    
    assert(data.success === true, 'Registration succeeds with admin key');
    assert(data.data.email === TEST_TESTER.email.toLowerCase(), 'Email normalized');
    
    Logger.log('Response: ' + JSON.stringify(data));
  } catch (error) {
    log('Test error: ' + error.toString(), 'FAIL');
  }
}

/**
 * Test 4: Register duplicate email (should fail)
 */
function test4_registerDuplicate() {
  log('=== Test 4: Register Duplicate Email ===');
  
  try {
    const response = UrlFetchApp.fetch(TEST_API_URL, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        action: 'register',
        email: TEST_TESTER.email,
        password: TEST_TESTER.password,
        role: TEST_TESTER.role,
        admin_key: ADMIN_KEY
      }),
      muteHttpExceptions: true
    });
    
    const data = JSON.parse(response.getContentText());
    
    assert(data.success === false, 'Duplicate registration fails');
    assert(data.error_code === 'EMAIL_EXISTS', 'Returns EMAIL_EXISTS error');
    
    Logger.log('Response: ' + JSON.stringify(data));
  } catch (error) {
    log('Test error: ' + error.toString(), 'FAIL');
  }
}

/**
 * Test 5: Login with wrong password (should fail)
 */
function test5_loginWrongPassword() {
  log('=== Test 5: Login With Wrong Password ===');
  
  try {
    const response = UrlFetchApp.fetch(TEST_API_URL, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        action: 'login',
        email: TEST_TESTER.email,
        password: 'WrongPassword123'
      }),
      muteHttpExceptions: true
    });
    
    const data = JSON.parse(response.getContentText());
    
    assert(data.success === false, 'Login fails with wrong password');
    assert(data.error_code === 'INVALID_CREDENTIALS', 'Returns INVALID_CREDENTIALS');
    
    Logger.log('Response: ' + JSON.stringify(data));
  } catch (error) {
    log('Test error: ' + error.toString(), 'FAIL');
  }
}

/**
 * Test 6: Login with correct credentials (should succeed)
 */
function test6_loginSuccess() {
  log('=== Test 6: Login Success ===');
  
  try {
    const response = UrlFetchApp.fetch(TEST_API_URL, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        action: 'login',
        email: TEST_TESTER.email,
        password: TEST_TESTER.password
      }),
      muteHttpExceptions: true
    });
    
    const data = JSON.parse(response.getContentText());
    
    assert(data.success === true, 'Login succeeds with correct credentials');
    assert(data.data.token !== undefined, 'Returns token');
    assert(data.data.email === TEST_TESTER.email.toLowerCase(), 'Returns email');
    assert(data.data.role === TEST_TESTER.role, 'Returns role');
    assert(data.data.expires_at > Date.now(), 'Token not yet expired');
    
    Logger.log('Response: ' + JSON.stringify(data));
    
    // Store token for next tests
    PropertiesService.getScriptProperties().setProperty('TEST_TOKEN', data.data.token);
    
    return data.data.token;
  } catch (error) {
    log('Test error: ' + error.toString(), 'FAIL');
  }
}

/**
 * Test 7: Whoami with valid token (should succeed)
 */
function test7_whoamiValid() {
  log('=== Test 7: Whoami With Valid Token ===');
  
  const token = PropertiesService.getScriptProperties().getProperty('TEST_TOKEN');
  
  if (!token) {
    log('No test token found. Run test6_loginSuccess first.', 'FAIL');
    return;
  }
  
  try {
    const response = UrlFetchApp.fetch(TEST_API_URL + '?action=whoami&token=' + token, {
      muteHttpExceptions: true
    });
    
    const data = JSON.parse(response.getContentText());
    
    assert(data.success === true, 'Whoami succeeds with valid token');
    assert(data.data.email === TEST_TESTER.email.toLowerCase(), 'Returns correct email');
    assert(data.data.role === TEST_TESTER.role, 'Returns correct role');
    
    Logger.log('Response: ' + JSON.stringify(data));
  } catch (error) {
    log('Test error: ' + error.toString(), 'FAIL');
  }
}

/**
 * Test 8: Whoami with invalid token (should fail)
 */
function test8_whoamiInvalid() {
  log('=== Test 8: Whoami With Invalid Token ===');
  
  try {
    const response = UrlFetchApp.fetch(TEST_API_URL + '?action=whoami&token=invalid-token-12345', {
      muteHttpExceptions: true
    });
    
    const data = JSON.parse(response.getContentText());
    
    assert(data.success === false, 'Whoami fails with invalid token');
    assert(data.error_code === 'INVALID_TOKEN', 'Returns INVALID_TOKEN error');
    
    Logger.log('Response: ' + JSON.stringify(data));
  } catch (error) {
    log('Test error: ' + error.toString(), 'FAIL');
  }
}

/**
 * Test 9: Rate limiting (should fail after 10 attempts)
 */
function test9_rateLimit() {
  log('=== Test 9: Rate Limiting ===');
  
  const testEmail = 'ratelimit@test.com';
  let rateLimitTriggered = false;
  
  try {
    for (let i = 0; i < 12; i++) {
      const response = UrlFetchApp.fetch(TEST_API_URL, {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify({
          action: 'login',
          email: testEmail,
          password: 'anypassword'
        }),
        muteHttpExceptions: true
      });
      
      const data = JSON.parse(response.getContentText());
      
      if (data.error_code === 'RATE_LIMIT') {
        rateLimitTriggered = true;
        log(`Rate limit triggered at attempt ${i + 1}`);
        break;
      }
      
      Utilities.sleep(100); // Small delay between attempts
    }
    
    assert(rateLimitTriggered, 'Rate limit triggers after multiple attempts');
  } catch (error) {
    log('Test error: ' + error.toString(), 'FAIL');
  }
}

/**
 * Test 10: Logout (should revoke token)
 */
function test10_logout() {
  log('=== Test 10: Logout ===');
  
  const token = PropertiesService.getScriptProperties().getProperty('TEST_TOKEN');
  
  if (!token) {
    log('No test token found. Run test6_loginSuccess first.', 'FAIL');
    return;
  }
  
  try {
    // Logout
    const logoutResponse = UrlFetchApp.fetch(TEST_API_URL, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        action: 'logout',
        token: token
      }),
      muteHttpExceptions: true
    });
    
    const logoutData = JSON.parse(logoutResponse.getContentText());
    assert(logoutData.success === true, 'Logout succeeds');
    
    // Try to use token after logout
    const whoamiResponse = UrlFetchApp.fetch(TEST_API_URL + '?action=whoami&token=' + token, {
      muteHttpExceptions: true
    });
    
    const whoamiData = JSON.parse(whoamiResponse.getContentText());
    assert(whoamiData.success === false, 'Token invalid after logout');
    assert(whoamiData.error_code === 'INVALID_TOKEN', 'Returns INVALID_TOKEN after logout');
    
    Logger.log('Logout response: ' + JSON.stringify(logoutData));
    Logger.log('Whoami response: ' + JSON.stringify(whoamiData));
  } catch (error) {
    log('Test error: ' + error.toString(), 'FAIL');
  }
}

// ============================================================
// RUN ALL TESTS
// ============================================================

/**
 * Run all tests in sequence
 * Execute this function in Apps Script editor
 */
function runAllTests() {
  log('========================================');
  log('ORDINAT BACKEND API - TEST SUITE');
  log('========================================');
  log('');
  
  test1_ping();
  log('');
  
  test2_registerNoKey();
  log('');
  
  test3_registerWithKey();
  log('');
  
  test4_registerDuplicate();
  log('');
  
  test5_loginWrongPassword();
  log('');
  
  test6_loginSuccess();
  log('');
  
  test7_whoamiValid();
  log('');
  
  test8_whoamiInvalid();
  log('');
  
  test9_rateLimit();
  log('');
  
  test10_logout();
  log('');
  
  log('========================================');
  log('TEST SUITE COMPLETE');
  log('========================================');
}

// ============================================================
// CLEANUP
// ============================================================

/**
 * Clean up test data
 * Run this after tests to remove test users
 */
function cleanupTestData() {
  log('=== Cleaning Up Test Data ===');
  
  try {
    const ss = getSpreadsheet();
    const usersSheet = ss.getSheetByName('AUTH_USERS');
    const tokensSheet = ss.getSheetByName('AUTH_TOKENS');
    
    // Remove test users
    const userData = usersSheet.getDataRange().getValues();
    for (let i = userData.length - 1; i >= 1; i--) {
      if (userData[i][0] && userData[i][0].includes('@ordinat.test')) {
        usersSheet.deleteRow(i + 1);
        log('Deleted user: ' + userData[i][0]);
      }
    }
    
    // Remove test tokens
    const tokenData = tokensSheet.getDataRange().getValues();
    for (let i = tokenData.length - 1; i >= 1; i--) {
      if (tokenData[i][1] && tokenData[i][1].includes('@ordinat.test')) {
        tokensSheet.deleteRow(i + 1);
        log('Deleted token for: ' + tokenData[i][1]);
      }
    }
    
    // Clear test token from properties
    PropertiesService.getScriptProperties().deleteProperty('TEST_TOKEN');
    
    log('Cleanup complete', 'PASS');
  } catch (error) {
    log('Cleanup error: ' + error.toString(), 'FAIL');
  }
}
