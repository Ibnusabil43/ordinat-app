# ⚡ Quick Start Guide - 5 Minutes to Deploy

Get your Ordinat authentication backend running in 5 minutes.

---

## 🚀 Step 1: Copy the Code (30 seconds)

1. Open your Google Spreadsheet
2. **Extensions** → **Apps Script**
3. Delete everything in `Code.gs`
4. Copy and paste the entire `backend/Code.gs` file
5. **Save** (Ctrl+S)

---

## ⚙️ Step 2: Configure Properties (1 minute)

1. Click **⚙️ Project Settings** (left sidebar)
2. Scroll to **Script Properties**
3. Click **Add script property** and add these 6 properties:

```
SPREADSHEET_ID          = YOUR_SHEET_ID_FROM_URL
PASSWORD_SALT           = MyRandomSalt2025!xyz
TOKEN_TTL_HOURS         = 12
LOGIN_RATE_LIMIT_PER_5MIN = 10
ALLOW_PUBLIC_REGISTER   = false
ADMIN_REGISTER_KEY      = MyAdminKey2025!abc
```

**Get SPREADSHEET_ID**: Copy from your sheet URL
```
https://docs.google.com/spreadsheets/d/1abc123xyz456/edit
                                        ↑ Copy this part
```

**Generate strong secrets**:
- PASSWORD_SALT: `openssl rand -base64 32` or random string
- ADMIN_REGISTER_KEY: `openssl rand -base64 24` or random string

---

## 🗄️ Step 3: Initialize Database (1 minute)

1. In Apps Script editor, select function dropdown
2. Choose **`initializeAuthSystem`**
3. Click **Run** ▶️
4. Click **Review permissions** → **Advanced** → **Go to project (unsafe)** → **Allow**
5. Check **Execution log** (bottom) - should see "✅ Auth system initialized"

This creates 3 sheets: `AUTH_USERS`, `AUTH_TOKENS`, `AUTH_LOGS`

---

## 👤 Step 4: Create Admin User (1 minute)

1. Find the `createFirstAdmin()` function in Code.gs (around line 884)
2. Edit these lines:
   ```javascript
   const email = 'admin@ordinat.app';      // ← Your email
   const password = 'AdminPassword123';    // ← Temporary password
   ```
3. Save (Ctrl+S)
4. Select **`createFirstAdmin`**
5. Click **Run** ▶️
6. Check log - should see "✅ Admin user created"

**⚠️ IMPORTANT**: You'll change this password after first login!

---

## 🌐 Step 5: Deploy API (2 minutes)

1. Click **Deploy** → **New deployment**
2. Click **⚙️** next to "Select type"
3. Choose **Web app**
4. Configure:
   - **Description**: `Ordinat API v1`
   - **Execute as**: **Me**
   - **Who has access**: **Anyone**
5. Click **Deploy**
6. **Copy the Web app URL** 
   ```
   https://script.google.com/macros/s/AKfycbxxx.../exec
                                         ↑ Your deployment ID
   ```
7. Save this URL somewhere safe

---

## ✅ Step 6: Test It! (30 seconds)

**Test 1: Ping**
```bash
curl "YOUR_WEB_APP_URL?action=ping"
```

Should return:
```json
{"success":true,"message":"API is running","data":{"timestamp":"2025-..."}}
```

**Test 2: Login**
```bash
curl -X POST "YOUR_WEB_APP_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "login",
    "email": "admin@ordinat.app",
    "password": "AdminPassword123"
  }'
```

Should return:
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "550e8400-...",
    "email": "admin@ordinat.app",
    "role": "admin",
    ...
  }
}
```

---

## 🎯 You're Done!

Your authentication backend is live at:
```
YOUR_WEB_APP_URL
```

---

## 🔧 Update Your Frontend

**Option 1: Config file**

Edit `src/shared/config/app.config.js`:
```javascript
export const appConfig = {
  apiBaseUrl: 'YOUR_WEB_APP_URL', // ← Paste here
  appName: 'Ordinat',
};
```

**Option 2: Environment variable**

Create `.env.production`:
```bash
VITE_API_URL=YOUR_WEB_APP_URL
```

Then use in code:
```javascript
const API_URL = import.meta.env.VITE_API_URL;
```

---

## 📝 Next Steps

### 1. Change Admin Password
- Login with frontend
- Navigate to profile/settings
- Change password from `AdminPassword123` to something secure

### 2. Create Tester Account

Via API (recommended):
```bash
curl -X POST "YOUR_WEB_APP_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "register",
    "email": "tester@example.com",
    "password": "Tester123",
    "role": "tester",
    "admin_key": "YOUR_ADMIN_REGISTER_KEY"
  }'
```

Or via Apps Script:
1. Edit `createFirstAdmin()` function
2. Change email/password/role to tester
3. Run function

### 3. Test Full Flow
- [ ] Register works (with admin_key)
- [ ] Login returns token
- [ ] Search works with token
- [ ] Logout revokes token

---

## 🐛 Troubleshooting

**"SPREADSHEET_ID not configured"**
- Go back to Step 2 and add script properties

**"Authorization required"**
- Re-run `initializeAuthSystem()` and click Allow

**Login returns wrong password (but it's correct)**
- Check PASSWORD_SALT is set in script properties
- Run `testPasswordHash()` function to verify hashing

**Can't register users**
- Make sure admin_key in request matches ADMIN_REGISTER_KEY property
- Check spelling and case

**CORS errors from frontend**
- Apps Script handles CORS automatically
- Make sure you're using the correct deployment URL
- Try testing with cURL first to verify backend works

---

## 📚 Full Documentation

For detailed information:
- **README.md** - Complete reference
- **API_REFERENCE.md** - All endpoints with examples
- **DEPLOYMENT.md** - Production deployment guide
- **TESTS.gs** - Automated test suite

---

## 🆘 Emergency Contacts

**Reset Everything**:
```javascript
// In Apps Script editor
1. Run: clearAllTokens()    // Logout all users
2. Run: listAllUsers()       // See all accounts
3. Delete sheets and re-run initializeAuthSystem()
```

**View Audit Log**:
- Open your spreadsheet
- Go to `AUTH_LOGS` sheet
- Sort by timestamp descending

**Test Password Hashing**:
```javascript
// In Apps Script editor
1. Select: testPasswordHash
2. Click Run
3. Check execution log
```

---

## ✨ Summary

**Completed in ~5 minutes**:
✅ Backend code deployed  
✅ Database initialized  
✅ Admin account created  
✅ API endpoint live  
✅ Frontend configured  

**Your API URL**:
```
[Write your deployment URL here]
```

**Your Admin Credentials**:
```
Email: [Your admin email]
Password: [Change this after first login!]
```

---

**🎉 Congratulations! Your authentication backend is ready to use!**

Start building your frontend login/register pages and integrate with this API.
