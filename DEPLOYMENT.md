# Deployment Guide - Ordinat App

Complete step-by-step deployment instructions for production deployment.

## 📋 Pre-Deployment Checklist

- [ ] Backend deployed to Google Apps Script
- [ ] AUTH_USERS sheet created with at least one active user
- [ ] Test login works via API URL
- [ ] Frontend environment variables configured
- [ ] Application tested locally
- [ ] Build passes without errors

## 🎯 Backend Deployment (Google Apps Script)

### Step 1: Configure Spreadsheet

1. **Open your Google Spreadsheet**
   - Ensure you have ±12 sheets (one per subtest)
   - Each sheet should have columns:
     - `Nama` (or any name variant)
     - `Kelas` (or any class variant)
     - `Timestamp` (or any time variant)

2. **Get Spreadsheet ID**
   - Copy from URL: `https://docs.google.com/spreadsheets/d/YOUR_SPREADSHEET_ID/edit`
   - Save this ID - you'll need it next

### Step 2: Deploy Apps Script

1. **Open Apps Script Editor**
   ```
   Extensions → Apps Script
   ```

2. **Replace Code**
   - Delete all existing code
   - Copy entire content from `backend/Code.gs`
   - Paste into editor

3. **Update Configuration**
   ```javascript
   const SPREADSHEET_ID = 'paste_your_spreadsheet_id_here';
   ```

4. **Save Project**
   - File → Save (or Ctrl+S)
   - Name: "Ordinat App Backend"

### Step 3: Initialize Auth System

1. **Create AUTH_USERS Sheet**
   - In Apps Script editor
   - Select function dropdown → `setupAuthSheet`
   - Click Run ▶️
   - Authorize when prompted (first time only)
   - Check execution log for "AUTH_USERS sheet created successfully"

2. **Generate Password Hash**
   - Select function → `testHashPassword`
   - Edit the function to set your password:
     ```javascript
     const password = 'your_secure_password_here';
     ```
   - Click Run ▶️
   - View → Execution log
   - Copy the hash (long hex string)

3. **Add Admin User**
   
   **Option A - Automated**:
   - Edit `addTestUser()` function with your details
   - Run the function
   
   **Option B - Manual**:
   - Open your spreadsheet → AUTH_USERS sheet
   - Add row:
     | email | password_hash | role | is_active | created_at |
     |-------|---------------|------|-----------|------------|
     | admin@example.com | [paste hash here] | admin | TRUE | 2025-12-17 |

### Step 4: Deploy Web App

1. **Create Deployment**
   ```
   Deploy → New deployment
   ```

2. **Configure**
   - Click ⚙️ (gear icon) → Select **Web app**
   - Settings:
     - **Description**: Ordinat App API v1.0
     - **Execute as**: Me (your email)
     - **Who has access**: 
       - ✅ Recommended: "Anyone with the link"
       - (Token authentication provides security)

3. **Deploy**
   - Click **Deploy**
   - Copy the **Web App URL**
   - Format: `https://script.google.com/macros/s/SCRIPT_ID/exec`
   - **SAVE THIS URL** - you'll need it for frontend!

4. **Test Backend**
   - Open URL in browser with query params:
     ```
     YOUR_WEB_APP_URL?action=login&email=admin@example.com&password=your_password
     ```
   - Expected response:
     ```json
     {
       "success": true,
       "token": "uuid-here",
       "email": "admin@example.com",
       "role": "admin",
       "expires_at": "..."
     }
     ```

### Updating Backend

To update after initial deployment:

1. Edit code in Apps Script
2. Save changes
3. Deploy → Manage deployments
4. Click ✏️ (edit) on your deployment
5. Version → New version
6. Deploy (URL stays the same)

## 🚀 Frontend Deployment

### Option 1: Netlify (Recommended - Easiest)

#### A. Prepare Build

1. **Update Environment Variables**
   
   Create `.env.production`:
   ```env
   VITE_API_BASE_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
   VITE_POLLING_INTERVAL=3000
   ```

2. **Test Build Locally**
   ```bash
   npm run build
   ```
   - Should create `dist/` folder
   - Check for errors

#### B. Deploy via Netlify UI

1. **Go to Netlify**
   - Sign up/login: https://netlify.com
   - Click "Add new site" → "Deploy manually"

2. **Upload**
   - Drag and drop `dist` folder
   - Wait for deployment

3. **Configure**
   - Site settings → Environment variables
   - Add:
     - `VITE_API_BASE_URL`: [Your Apps Script URL]
     - `VITE_POLLING_INTERVAL`: 3000

4. **Redeploy**
   - Deploys → Trigger deploy
   - (To use env variables)

5. **Custom Domain** (Optional)
   - Domain settings → Add custom domain
   - Follow DNS instructions

#### C. Deploy via Netlify CLI

```bash
# Install CLI
npm install -g netlify-cli

# Login
netlify login

# Build
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

### Option 2: Vercel

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Build Project**
   ```bash
   npm run build
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

4. **Configure Environment**
   - During deployment, add:
     - `VITE_API_BASE_URL`
   - OR in Vercel dashboard → Settings → Environment Variables

### Option 3: Firebase Hosting

1. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login**
   ```bash
   firebase login
   ```

3. **Initialize Project**
   ```bash
   firebase init
   ```
   - Select: Hosting
   - Public directory: `dist`
   - Single-page app: Yes
   - GitHub actions: No (optional)

4. **Build**
   ```bash
   npm run build
   ```

5. **Deploy**
   ```bash
   firebase deploy
   ```

6. **Environment Variables**
   - Firebase doesn't support build-time env vars directly
   - Use `.env.production` (committed to repo) OR
   - Use Firebase Functions for runtime config

### Option 4: GitHub Pages

1. **Update `vite.config.js`**
   ```javascript
   export default defineConfig({
     base: '/ordinat-app/', // Your repo name
     // ... rest of config
   })
   ```

2. **Build**
   ```bash
   npm run build
   ```

3. **Deploy Script** (add to package.json)
   ```json
   {
     "scripts": {
       "deploy": "npm run build && gh-pages -d dist"
     }
   }
   ```

4. **Install gh-pages**
   ```bash
   npm install -D gh-pages
   ```

5. **Deploy**
   ```bash
   npm run deploy
   ```

6. **Configure GitHub**
   - Repo → Settings → Pages
   - Source: gh-pages branch

## 🔐 Security Configuration

### Production Environment Variables

**NEVER commit `.env` with real values!**

Create `.env.production`:
```env
VITE_API_BASE_URL=https://script.google.com/macros/s/REAL_SCRIPT_ID/exec
VITE_POLLING_INTERVAL=3000
```

Add to `.gitignore`:
```
.env
.env.production
.env.local
```

### Apps Script Security

1. **Verify Deployment Settings**
   - Execute as: Me ✅
   - Who has access: Anyone with link ✅
   - Token auth provides security layer

2. **Restrict Access** (Optional)
   - If using Google Workspace
   - Change "Who has access" → "Only organization users"

3. **Regular Security Checks**
   - Monitor Apps Script execution logs
   - Check for unusual API usage
   - Rotate tokens periodically

## 📊 Post-Deployment Verification

### 1. Test Authentication

```bash
# Test login
curl "YOUR_PRODUCTION_URL/api?action=login&email=test@example.com&password=testpass"

# Expected: { "success": true, "token": "...", ... }
```

### 2. Test Search

1. Login via UI
2. Search for a known participant name
3. Verify results display correctly
4. Check polling updates work (wait 3 seconds)

### 3. Test Mobile

1. Open site on mobile device
2. Test login
3. Test search
4. Verify responsive layout
5. Test dark mode toggle

### 4. Performance Check

1. Open DevTools → Network
2. Perform search
3. Check API response time (should be <2s)
4. Verify polling doesn't overload

## 🔄 Update Workflow

### Updating Frontend

1. Make code changes locally
2. Test thoroughly: `npm run dev`
3. Build: `npm run build`
4. Deploy:
   - Netlify: Drag `dist` folder OR `netlify deploy --prod`
   - Vercel: `vercel --prod`
   - Firebase: `firebase deploy`

### Updating Backend

1. Edit `backend/Code.gs`
2. Paste into Apps Script editor
3. Save
4. Deploy → Manage deployments → Edit → New version
5. Test API endpoint

## 🐛 Troubleshooting Deployment

### Frontend Issues

**Build Fails**
```bash
# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

**API Not Working After Deploy**
- Check environment variables are set
- Verify `VITE_API_BASE_URL` is correct
- Must start with `https://script.google.com/macros/s/`

**404 on Refresh**
- Configure platform for SPA:
  - Netlify: Add `_redirects` file
    ```
    /*    /index.html   200
    ```
  - Vercel: Auto-configured
  - Firebase: Set in `firebase.json`

### Backend Issues

**"Token tidak valid"**
- Frontend URL doesn't match deployed Web App URL
- Update `.env.production` with correct URL

**CORS Errors**
- Apps Script Web App should handle CORS automatically
- Verify deployment is "Anyone with link"

**Slow Performance**
- Enable caching in Apps Script
- Reduce `MAX_RESULTS` constant
- Optimize spreadsheet (fewer columns)

## 📱 Adding Test Users

After deployment, add more users:

1. **Open Spreadsheet → AUTH_USERS**

2. **Generate Password Hash**
   - Apps Script → `testHashPassword()` function
   - Edit password, run, copy hash

3. **Add Row**
   | email | password_hash | role | is_active | created_at |
   |-------|---------------|------|-----------|------------|
   | tester1@example.com | [hash] | tester | TRUE | 2025-12-17 |

4. **Test Login**
   - Use new credentials in app

## 🎉 Deployment Complete!

Your app is now live. Share the URL with your team:

- Frontend: `https://your-app.netlify.app` (or your chosen platform)
- Users can login with credentials from AUTH_USERS sheet

## 📞 Support

If deployment fails:
1. Check execution logs in Apps Script
2. Check browser console for errors
3. Verify all environment variables
4. Review this guide step-by-step

---

**Deployment Checklist Summary**

Backend:
- [x] Spreadsheet ID configured
- [x] AUTH_USERS sheet created
- [x] Test user added
- [x] Web App deployed
- [x] API tested

Frontend:
- [x] Environment variables set
- [x] Build successful
- [x] Deployed to hosting platform
- [x] Production tested
- [x] Mobile verified

Security:
- [x] Real API URL in production env
- [x] .env files in .gitignore
- [x] Token auth working
- [x] HTTPS enabled

Ready for production! 🚀
