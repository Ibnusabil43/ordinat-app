# Ordinat Backend - Deployment Checklist

Complete step-by-step deployment guide for production.

## 📋 Pre-Deployment Checklist

### ✅ 1. Google Spreadsheet Setup

- [ ] Create or identify your Google Spreadsheet
- [ ] Copy the Spreadsheet ID from URL
  - URL format: `https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit`
  - Example: `1a2b3c4d5e6f7g8h9i0j`
- [ ] Ensure you have edit access to the spreadsheet

### ✅ 2. Apps Script Project Setup

- [ ] Open Google Sheets
- [ ] Go to **Extensions** → **Apps Script**
- [ ] Delete default `Code.gs` content
- [ ] Copy entire `backend/Code.gs` from this repository
- [ ] Paste into Apps Script editor
- [ ] Save (Ctrl+S or Cmd+S)
- [ ] Name project: "Ordinat Backend API"

### ✅ 3. Script Properties Configuration

Open **Project Settings** (gear icon) → **Script Properties**

Add each property:

| Property Name | Example Value | Notes |
|---------------|---------------|-------|
| `SPREADSHEET_ID` | `1a2b3c4d5e6f...` | From step 1 |
| `PASSWORD_SALT` | `MySecr3t$alt!2025` | Random secret string, **keep secure** |
| `TOKEN_TTL_HOURS` | `12` | Token validity (hours) |
| `LOGIN_RATE_LIMIT_PER_5MIN` | `10` | Max login attempts per 5 min |
| `ALLOW_PUBLIC_REGISTER` | `false` | Set `true` to allow public signup |
| `ADMIN_REGISTER_KEY` | `Admin$Key!2025` | Secret key for registration, **keep secure** |

**⚠️ CRITICAL**:
- Never commit `PASSWORD_SALT` or `ADMIN_REGISTER_KEY` to version control
- Use strong, random values (20+ characters)
- Store securely in password manager

### ✅ 4. Initialize Database

In Apps Script editor:

1. Select function: **`initializeAuthSystem`**
2. Click **Run** (▶️ button)
3. Authorize when prompted:
   - Click **Review Permissions**
   - Select your Google account
   - Click **Advanced** → **Go to Ordinat Backend API (unsafe)**
   - Click **Allow**
4. Check **Execution log** (bottom panel) for success message
5. Verify sheets created in your spreadsheet:
   - `AUTH_USERS`
   - `AUTH_TOKENS`
   - `AUTH_LOGS`

### ✅ 5. Create First Admin

1. Edit `createFirstAdmin()` function in Code.gs:
   ```javascript
   const email = 'admin@yourdomain.com';  // ← Change this
   const password = 'ChangeMe123!';       // ← Change this
   ```
2. Save the file (Ctrl+S)
3. Select function: **`createFirstAdmin`**
4. Click **Run** ▶️
5. Check execution log for success
6. **Immediately change this password after first login!**

### ✅ 6. Deploy Web App

1. Click **Deploy** → **New deployment**
2. Click **⚙️ Settings** icon → Select **Web app**
3. Configure deployment:

   **Deployment Configuration**:
   - **Description**: `Ordinat API v1.0 - Production`
   - **Execute as**: **Me** (your Google account)
   - **Who has access**: **Anyone**
     - ⚠️ This allows public access to the API
     - Authentication is handled by the API itself

4. Click **Deploy**
5. **Copy the Web app URL** 
   - Format: `https://script.google.com/macros/s/{DEPLOYMENT_ID}/exec`
   - Save this URL - you'll need it for frontend configuration

### ✅ 7. Test API Endpoints

**7.1 Test Ping**
```bash
curl "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec?action=ping"
```

Expected response:
```json
{
  "success": true,
  "message": "API is running",
  "data": {
    "timestamp": "2025-12-17T..."
  }
}
```

**7.2 Test Login**
```bash
curl -X POST "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "login",
    "email": "admin@yourdomain.com",
    "password": "ChangeMe123!"
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "550e8400-...",
    "email": "admin@yourdomain.com",
    "role": "admin",
    ...
  }
}
```

**7.3 Test Token Validation**
```bash
curl "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec?action=whoami&token=YOUR_TOKEN"
```

### ✅ 8. Frontend Configuration

Update your frontend config file:

**src/shared/config/app.config.js**:
```javascript
export const appConfig = {
  apiBaseUrl: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
  appName: 'Ordinat',
  // ... other config
};
```

**Or use environment variable**:
```bash
# .env.production
VITE_API_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```

### ✅ 9. Security Hardening

- [ ] Change admin password immediately after first login
- [ ] Verify `PASSWORD_SALT` is not in git history
- [ ] Verify `ADMIN_REGISTER_KEY` is not in git history
- [ ] Test rate limiting (attempt 11+ logins)
- [ ] Test token expiry (wait TOKEN_TTL_HOURS)
- [ ] Review AUTH_LOGS sheet for any suspicious activity
- [ ] Set up monitoring/alerting for AUTH_LOGS (optional)

### ✅ 10. Create Additional Users

**Option A: Via API** (recommended for testers)
```bash
curl -X POST "YOUR_API_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "register",
    "email": "tester@example.com",
    "password": "Test123456",
    "role": "tester",
    "admin_key": "YOUR_ADMIN_REGISTER_KEY"
  }'
```

**Option B: Via Apps Script** (for admins)
1. Edit `createFirstAdmin()` function
2. Change email, password, and role
3. Run function
4. Repeat as needed

## 🔄 Updating the Backend

When you need to update the code:

### Option 1: New Deployment (Recommended)

1. Make changes in Apps Script editor
2. Save changes
3. Click **Deploy** → **New deployment**
4. Update frontend with new deployment URL
5. Keep old deployment as backup

### Option 2: Update Existing Deployment

1. Make changes in Apps Script editor
2. Save changes
3. Click **Deploy** → **Manage deployments**
4. Click ✏️ (edit) on active deployment
5. Click **Version** → **New version**
6. Add description (e.g., "Bug fix: rate limiting")
7. Click **Deploy**
8. No frontend changes needed (URL stays the same)

## 📊 Post-Deployment Monitoring

### Check Execution Logs

**Apps Script Editor**:
1. Click **Executions** (clock icon, left sidebar)
2. Review recent executions for errors
3. Filter by status: Success / Error

### Review Auth Logs

**Google Sheets** (AUTH_LOGS sheet):
- Monitor login failures
- Watch for repeated RATE_LIMIT events
- Check for invalid token attempts

Example query for suspicious activity:
```
Filter column "action" = "login_fail"
Sort by "timestamp" descending
```

### Performance Monitoring

Track these metrics:
- Average API response time (Apps Script execution log)
- Cache hit rate (fewer sheet reads = better)
- Token generation rate
- Active user count (AUTH_TOKENS sheet)

## 🆘 Rollback Procedure

If deployment fails:

**Immediate Rollback**:
1. Go to **Deploy** → **Manage deployments**
2. Find previous working version
3. Click ⚙️ → **Version**
4. Select previous version
5. Click **Deploy**

**Emergency Fix**:
1. Click **Archive** on broken deployment
2. Create new deployment from working code
3. Update frontend with new URL (if needed)

## 🔐 Security Audit Checklist

Run quarterly:

- [ ] Review all users in AUTH_USERS sheet
- [ ] Disable inactive accounts (set is_active = FALSE)
- [ ] Clear old tokens (older than 30 days)
- [ ] Rotate PASSWORD_SALT (requires password reset for all users)
- [ ] Review AUTH_LOGS for anomalies
- [ ] Test rate limiting still works
- [ ] Verify token expiry enforcement
- [ ] Check for unauthorized admin accounts

## 📈 Scaling Considerations

**Current limits** (Google Apps Script):
- **Execution time**: 6 minutes per request
- **Daily quota**: 90 minutes total runtime
- **Concurrent executions**: 30 simultaneous
- **URL Fetch calls**: 20,000/day

**If you hit limits**:
1. Optimize sheet reads (add more caching)
2. Reduce TOKEN_TTL_HOURS (fewer active tokens)
3. Implement token cleanup script
4. Consider migrating to dedicated backend (Node.js, Cloud Functions)

**Token cleanup script** (run weekly):
```javascript
function cleanupExpiredTokens() {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName('AUTH_TOKENS');
  const data = sheet.getDataRange().getValues();
  
  const now = nowMs();
  let deletedCount = 0;
  
  // Delete from bottom to top (to preserve row indices)
  for (let i = data.length - 1; i >= 1; i--) {
    const expiresAt = data[i][3];
    const revoked = data[i][5];
    
    // Delete if expired more than 7 days ago or revoked
    if (revoked || (expiresAt < now - 7 * 24 * 60 * 60 * 1000)) {
      sheet.deleteRow(i + 1);
      deletedCount++;
    }
  }
  
  Logger.log('Cleaned up ' + deletedCount + ' expired tokens');
}
```

Set up trigger:
1. Click ⏰ **Triggers** (left sidebar)
2. Add Trigger → **cleanupExpiredTokens**
3. **Time-driven** → **Week timer**
4. Save

## ✅ Final Verification

Before going live:

- [ ] Ping endpoint returns 200
- [ ] Login works with admin account
- [ ] Registration works with admin_key
- [ ] Registration fails without admin_key
- [ ] Search requires valid token
- [ ] Expired token is rejected
- [ ] Logout revokes token
- [ ] Rate limit triggers after 10 attempts
- [ ] AUTH_LOGS records all events
- [ ] Frontend can communicate with API
- [ ] CORS works from production domain
- [ ] All script properties are set
- [ ] All sheets exist and have headers
- [ ] Admin password has been changed

## 📞 Deployment Support

**Common Issues**:

| Issue | Solution |
|-------|----------|
| "Authorization required" | Re-run `initializeAuthSystem()` and authorize |
| "SPREADSHEET_ID not configured" | Add to Script Properties |
| CORS errors | Apps Script handles CORS automatically; check URL |
| Token always invalid | Verify `PASSWORD_SALT` is consistent |
| Can't register users | Check `ADMIN_REGISTER_KEY` matches |

**Need Help?**
1. Check Apps Script execution log
2. Review AUTH_LOGS sheet
3. Test with cURL to isolate frontend issues
4. Check all script properties are set correctly

---

## 🎉 Deployment Complete!

Your Ordinat backend API is now live and ready for production use.

**Next Steps**:
1. Update frontend to use production API URL
2. Create additional tester accounts
3. Train users on login process
4. Monitor AUTH_LOGS for first week
5. Set up weekly token cleanup trigger (optional)

**Important Reminders**:
- ⚠️ Change admin password immediately
- ⚠️ Never expose `ADMIN_REGISTER_KEY` to frontend
- ⚠️ Store `PASSWORD_SALT` securely (never in git)
- ⚠️ Monitor AUTH_LOGS regularly

---

**Deployed on**: _________________  
**Deployment URL**: _________________  
**Admin Email**: _________________  
**Deployed by**: _________________
