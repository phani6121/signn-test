# Fix Server-Side Error

## Error Message
```
Application error: a server-side exception has occurred while loading localhost
```

## Common Causes

### 1. Missing GEMINI_API_KEY
**Most Common Cause**

The app requires a Gemini API key to initialize. If it's missing, the server will crash.

**Fix:**
1. Open `.env.local` in project root
2. Add:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
3. Get API key from: https://aistudio.google.com/app/apikey
4. **Restart dev server** (Ctrl+C, then `npm run dev`)

### 2. Invalid Firebase Service Account Key
**Second Most Common**

If the Firebase key is malformed, it will cause initialization errors.

**Fix:**
1. Check `.env.local` has `FIREBASE_SERVICE_ACCOUNT_KEY`
2. Verify it's minified to one line
3. Check JSON is valid (no syntax errors)
4. **Restart dev server**

### 3. Module Initialization Error
**Less Common**

Some module is failing to load during startup.

**Fix:**
1. Check server console for the actual error message
2. Look for stack trace pointing to specific file
3. Common issues:
   - Missing environment variable
   - Invalid JSON in env vars
   - Network issues during module load

## Quick Diagnostic Steps

### Step 1: Check Server Console
The terminal where you ran `npm run dev` will show the actual error:

```bash
# Look for lines like:
Error: ...
at ...
```

### Step 2: Verify Environment Variables
```bash
# Check if .env.local exists
ls .env.local  # or dir .env.local on Windows

# Check if variables are set (don't show values for security)
# Just verify file exists and has content
```

### Step 3: Check Required Variables
Your `.env.local` should have:
```env
GEMINI_API_KEY=AIza...
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
```

### Step 4: Restart Server
**CRITICAL:** Always restart after changing `.env.local`:
```bash
# Stop server (Ctrl+C)
npm run dev
```

## Detailed Error Messages

### "GEMINI_API_KEY is required"
- **Fix:** Add `GEMINI_API_KEY=...` to `.env.local`
- **Get key:** https://aistudio.google.com/app/apikey

### "FIREBASE_SERVICE_ACCOUNT_KEY is not set"
- **Fix:** Add Firebase service account key to `.env.local`
- **Get key:** Firebase Console → Project Settings → Service Accounts

### "Failed to initialize Firebase Admin"
- **Fix:** Check Firebase key JSON is valid and minified
- **Verify:** JSON should be on one line

### "Failed to initialize Google AI plugin"
- **Fix:** Check Gemini API key is valid
- **Verify:** Key should start with `AIza`

## Testing After Fix

1. **Restart server:**
   ```bash
   npm run dev
   ```

2. **Check server starts without errors:**
   - Should see: "Ready on http://localhost:9003"
   - No red error messages

3. **Test endpoints:**
   - `http://localhost:9003/api/test-gemini` - Test Gemini API
   - `http://localhost:9003/api/test-firestore` - Test Firestore

4. **Test main page:**
   - `http://localhost:9003` - Should load without errors

## Example .env.local

```env
# Required: Gemini API Key
GEMINI_API_KEY=AIzaSyBsfb-q45sZ82pOhn38AXUseDJ6wQkaowU

# Required: Firebase Service Account Key (minified JSON)
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"tuition-teacher-7682f",...}

# Optional
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:9003
```

## Still Not Working?

1. **Check server logs** - The terminal output shows the real error
2. **Clear Next.js cache:**
   ```bash
   rm -rf .next
   npm run dev
   ```
   Or on Windows:
   ```bash
   rmdir /s /q .next
   npm run dev
   ```

3. **Verify Node version:**
   ```bash
   node --version  # Should be 18+ or 20+
   ```

4. **Reinstall dependencies:**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   npm run dev
   ```

## Prevention

To avoid this error:
- ✅ Always add required env vars before starting server
- ✅ Restart server after changing `.env.local`
- ✅ Test endpoints after adding keys
- ✅ Check server console for warnings

---

**Most likely fix:** Add `GEMINI_API_KEY` to `.env.local` and restart server!










