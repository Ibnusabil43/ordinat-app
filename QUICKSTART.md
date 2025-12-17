# Quick Start Guide - Ordinat App

Get up and running in 15 minutes.

## ⚡ TL;DR

1. Setup backend (Google Apps Script)
2. Copy Web App URL
3. Configure frontend `.env`
4. Run `npm install && npm run dev`
5. Login with credentials from AUTH_USERS sheet

## 📋 Prerequisites

- ✅ Google Account
- ✅ Google Spreadsheet with psychotest data
- ✅ Node.js 18+ installed
- ✅ 15 minutes of your time

## 🚀 Step-by-Step Setup

### Step 1: Backend (5 minutes)

1. **Open your Google Spreadsheet**
   - Must contain psychotest response data
   - Each sheet = one subtest
   - Must have columns: Nama, Kelas, Timestamp

2. **Copy Spreadsheet ID**
   ```
   From URL: https://docs.google.com/spreadsheets/d/THIS_IS_YOUR_ID/edit
   ```

3. **Open Apps Script**
   ```
   Extensions → Apps Script
   ```

4. **Copy backend code**
   - Open `backend/Code.gs` from this project
   - Copy ALL content
   - Paste into Apps Script editor (replace existing code)

5. **Update Spreadsheet ID**
   ```javascript
   const SPREADSHEET_ID = 'paste_your_spreadsheet_id_here';
   ```

6. **Create AUTH_USERS sheet**
   - Select function: `setupAuthSheet`
   - Click Run ▶️
   - Authorize when prompted
   - Wait for "Execution completed"

7. **Generate password hash**
   - Edit `testHashPassword()` function:
     ```javascript
     const password = 'yourpassword123';
     ```
   - Select function: `testHashPassword`
   - Click Run ▶️
   - View → Execution log
   - Copy the hash (long string)

8. **Add admin user**
   - Go back to your spreadsheet
   - Open AUTH_USERS sheet
   - Add row:
     ```
     Email: admin@example.com
     Password Hash: [paste hash from step 7]
     Role: admin
     Is Active: TRUE
     Created At: [today's date]
     ```

9. **Deploy Web App**
   ```
   Deploy → New deployment → Web app
   Execute as: Me
   Who has access: Anyone with the link
   Click: Deploy
   ```

10. **Copy Web App URL**
    ```
    Should look like:
    https://script.google.com/macros/s/LONG_ID_HERE/exec
    ```
    **SAVE THIS URL!**

### Step 2: Frontend (5 minutes)

1. **Clone or download this project**
   ```bash
   cd ordinat-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   # Copy example env file
   cp .env.example .env
   
   # Edit .env (use your favorite text editor)
   # Add your Web App URL from Step 1.10
   ```
   
   Your `.env` should look like:
   ```env
   VITE_API_BASE_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
   VITE_POLLING_INTERVAL=3000
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open browser**
   ```
   http://localhost:5173
   ```

### Step 3: Test (5 minutes)

1. **Login**
   - Use credentials from AUTH_USERS sheet
   - Email: admin@example.com
   - Password: yourpassword123 (from step 1.7)

2. **Search**
   - Type a participant name
   - Should see autocomplete suggestions
   - Results show name, class, subtests, timestamps

3. **Test features**
   - ✅ Dark mode toggle (top right)
   - ✅ Auto-refresh (wait 3 seconds while searching)
   - ✅ Mobile view (resize browser)
   - ✅ Logout

## ✅ Success Checklist

After completing setup, verify:

- [ ] Backend deployed to Google Apps Script
- [ ] Test user exists in AUTH_USERS sheet
- [ ] Frontend running on localhost
- [ ] Can login successfully
- [ ] Search returns results
- [ ] Dark mode works
- [ ] Auto-refresh works (polling)

## 🐛 Common Issues

### "Cannot find AUTH_USERS sheet"
→ Run `setupAuthSheet()` function in Apps Script

### "Password salah"
→ Verify password hash in AUTH_USERS matches `testHashPassword()` output

### "Token tidak valid"
→ Check VITE_API_BASE_URL in `.env` matches your Web App URL exactly

### No search results
→ Verify spreadsheet has sheets with "Nama" column

### Build errors
→ Run `rm -rf node_modules && npm install`

## 📱 Add More Users

1. Apps Script → `testHashPassword()` function
2. Edit password
3. Run, copy hash
4. Add row to AUTH_USERS sheet

## 🚀 Deploy to Production

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

Quick options:
- **Netlify**: Drag `dist` folder after `npm run build`
- **Vercel**: `vercel --prod`
- **Firebase**: `firebase deploy`

## 📞 Need Help?

1. Check [README.md](./README.md) for full documentation
2. Review [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment guide
3. Read [ARCHITECTURE.md](./ARCHITECTURE.md) for extending features

## 🎉 You're Ready!

Your psychotest verification system is now running. Share the URL with your field testers and make their job easier!

---

**Next Steps:**
- Add more test users
- Customize theme colors (tailwind.config.js)
- Deploy to production
- Add new features (see ARCHITECTURE.md)

Happy testing! 🧪✨
