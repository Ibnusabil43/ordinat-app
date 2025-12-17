# Migration Guide: v1.0 → v1.1

## ⚠️ Breaking Changes

Version 1.1 introduces improved password hashing with salt. This means **existing password hashes are incompatible** with the new system.

---

## 🔄 Migration Steps

### Option 1: Re-register Users (Recommended)

This is the easiest and most secure method:

1. **Backup existing AUTH_USERS sheet**
   - Duplicate the sheet or export to CSV
   - Keep record of user emails and roles

2. **Clear AUTH_USERS**
   - Delete all user rows (keep headers)
   - OR create new sheet with correct structure

3. **Deploy updated backend**
   - Copy new `backend/Code.gs` to Apps Script
   - Update `SPREADSHEET_ID`
   - Save and deploy

4. **Notify users**
   - Send email to all users
   - Ask them to register at `/register`
   - Provide registration link

5. **Users self-register**
   - Users go to registration page
   - Fill in email + password
   - System creates new account with proper hash

### Option 2: Update Hashes Manually

If you must preserve existing users without re-registration:

1. **Update backend first**
   - Deploy new `Code.gs` with improved hashing

2. **Generate new hashes**
   - For each user, run this in Apps Script:
   ```javascript
   function regenerateHash() {
     const password = 'original_password'; // Get from user
     const salt = 'ordinat_app_salt_2025';
     const saltedPassword = salt + password + salt;
     
     const rawHash = Utilities.computeDigest(
       Utilities.DigestAlgorithm.SHA_256,
       saltedPassword
     );
     
     const hash = rawHash.map(function(byte) {
       var v = (byte < 0) ? 256 + byte : byte;
       return ("0" + v.toString(16)).slice(-2);
     }).join("");
     
     Logger.log('New hash: ' + hash);
   }
   ```

3. **Update AUTH_USERS**
   - Replace old hash with new hash for each user
   - Test login to verify

### Option 3: Temporary Dual-Hash Support (Advanced)

If you need zero-downtime migration:

1. **Keep old hash column**
   - Rename `password_hash` to `password_hash_old`
   - Add new column `password_hash_new`

2. **Modify login handler**
   - Try new hash first
   - Fall back to old hash if new fails
   - When old hash succeeds, update to new hash

3. **Example code**:
   ```javascript
   // In handleLogin()
   const storedHashNew = row[passwordHashNewCol];
   const storedHashOld = row[passwordHashOldCol];
   const inputHashNew = hashPasswordNew(password);
   const inputHashOld = hashPasswordOld(password);
   
   if (storedHashNew === inputHashNew) {
     // New hash matched - continue
   } else if (storedHashOld === inputHashOld) {
     // Old hash matched - upgrade to new
     authSheet.getRange(i + 1, passwordHashNewCol + 1).setValue(inputHashNew);
     // continue login
   } else {
     // Both failed
     return error
   }
   ```

---

## 🔐 Password Hash Comparison

### Old Hashing (v1.0)
```javascript
function hashPassword(password) {
  const rawHash = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    password
  );
  return hexString(rawHash);
}
```

### New Hashing (v1.1)
```javascript
function hashPassword(password) {
  const salt = 'ordinat_app_salt_2025';
  const saltedPassword = salt + password + salt;
  
  const rawHash = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    saltedPassword
  );
  return hexString(rawHash);
}
```

**Key Difference**: Salt is added before and after password.

---

## ✅ Verification Steps

After migration, verify:

1. **Registration works**
   - Go to `/register`
   - Create test account
   - Check AUTH_USERS for new row

2. **Login works**
   - Use registered credentials
   - Should receive valid token
   - Should redirect to dashboard

3. **Logout works**
   - Click logout button
   - Should clear session
   - Should redirect to login

4. **Route guards work**
   - Try accessing `/dashboard` while logged out → redirects to `/login`
   - Try accessing `/login` while logged in → redirects to `/dashboard`

---

## 🐛 Troubleshooting

### "Email atau password salah" after migration

**Cause**: Hash mismatch

**Solutions**:
1. Verify you're using the new hashing function
2. Check salt value matches: `ordinat_app_salt_2025`
3. Try re-registering the user
4. Compare hash values in sheet vs computed hash

### Users can't login after update

**Immediate fix**:
1. Have all users re-register
2. OR manually regenerate hashes using Option 2 above

### Want to rollback

1. Restore AUTH_USERS backup
2. Deploy old Code.gs (v1.0)
3. Remove registration page route
4. Users can login with old hashes

---

## 📊 Migration Checklist

- [ ] Backup AUTH_USERS sheet
- [ ] Deploy new backend (Code.gs)
- [ ] Test registration endpoint
- [ ] Test login with new user
- [ ] Notify existing users
- [ ] Users re-register OR hashes updated manually
- [ ] Verify all users can login
- [ ] Test route guards
- [ ] Update frontend (.env if needed)
- [ ] Deploy frontend
- [ ] Monitor for login issues
- [ ] Delete backup after 1 week

---

## 💡 Recommendations

1. **Choose Option 1** (re-registration) unless you have hundreds of users
2. **Communicate clearly** with users about the change
3. **Set a deadline** for users to re-register
4. **Provide support** for users who have trouble
5. **Test thoroughly** in development before production
6. **Keep backups** for at least 1 week

---

## 🚀 Future Improvements

After migration, consider implementing:
- Email verification on registration
- Password reset functionality
- Account recovery options
- Audit logging for security events

---

**Need Help?** Check the [AUTHENTICATION.md](AUTHENTICATION.md) guide or contact the development team.
