# Fix Gemini API Key Error

## Error Message
```
API key not valid. Please pass a valid API key.
```

## Quick Fix Steps

### Step 1: Get a Valid Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"** or **"Get API Key"**
4. Select your Google Cloud project (or create a new one)
5. Copy the API key (starts with `AIza...`)

### Step 2: Add to .env.local

1. Open `.env.local` in your project root
2. Add or update the line:
   ```env
   GEMINI_API_KEY=AIzaSy...your-actual-key-here
   ```
3. **Important:** 
   - No quotes around the key
   - No spaces before or after the `=`
   - Must be on a single line

### Step 3: Restart Your Server

**CRITICAL:** You must restart your dev server after adding/changing environment variables!

```bash
# Stop the server (Ctrl+C)
# Then restart:
npm run dev
```

### Step 4: Test the API Key

1. Visit: `http://localhost:9003/api/test-gemini`
2. Should see: `"✅ Gemini API connection successful!"`

## Common Issues

### Issue 1: API Key Not Found
**Error:** `GEMINI_API_KEY or GOOGLE_API_KEY not found`

**Solution:**
- Check `.env.local` exists in project root (not in `src/` or other folders)
- Verify variable name is exact: `GEMINI_API_KEY` (case-sensitive)
- Restart dev server after adding

### Issue 2: Invalid API Key
**Error:** `API key not valid` or `400 Bad Request`

**Solutions:**
- Get a fresh API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
- Make sure you copied the entire key (they're long!)
- Check for extra spaces or quotes
- Verify the key hasn't been revoked/deleted
- Make sure API is enabled in Google Cloud Console

### Issue 3: API Key Format Wrong
**Error:** Various authentication errors

**Solution:**
- Don't add quotes: `GEMINI_API_KEY="AIza..."` ❌
- Do this: `GEMINI_API_KEY=AIza...` ✅
- No spaces: `GEMINI_API_KEY = AIza...` ❌

### Issue 4: Server Not Restarted
**Error:** Changes not taking effect

**Solution:**
- Environment variables are loaded when server starts
- **Always restart** after changing `.env.local`
- Stop server (Ctrl+C) and run `npm run dev` again

## Verify Your Setup

### Check 1: File Location
```bash
# Should be in project root
ls .env.local
# or
dir .env.local
```

### Check 2: File Contents
Your `.env.local` should look like:
```env
GEMINI_API_KEY=AIzaSyBsfb-q45sZ82pOhn38AXUseDJ6wQkaowU
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
NODE_ENV=development
```

### Check 3: Test Endpoint
```bash
# After restarting server
curl http://localhost:9003/api/test-gemini
```

Expected response:
```json
{
  "success": true,
  "message": "✅ Gemini API connection successful!",
  "apiKeyPresent": true
}
```

## Get a New API Key

If your key is invalid or expired:

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Click on your existing key (if any) → Delete it
3. Click **"Create API Key"**
4. Select project: `tuition-teacher-7682f` (or create new)
5. Copy the new key
6. Update `.env.local`
7. Restart server

## Enable Gemini API in Google Cloud

If you get permission errors:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select project: `tuition-teacher-7682f`
3. Go to **APIs & Services** → **Library**
4. Search for **"Generative Language API"**
5. Click **Enable**

## Example .env.local

```env
# Gemini API Key (REQUIRED)
# Get from: https://aistudio.google.com/app/apikey
GEMINI_API_KEY=AIzaSyBsfb-q45sZ82pOhn38AXUseDJ6wQkaowU

# Firebase Service Account Key (REQUIRED for database)
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}

# Optional
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:9003
```

## Still Not Working?

1. **Check server logs** for error messages
2. **Test the key directly:**
   ```bash
   curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=YOUR_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{"contents":[{"parts":[{"text":"Hello"}]}]}'
   ```
3. **Verify key format:**
   - Should start with `AIza`
   - Should be about 39 characters long
   - No spaces or special characters (except the key itself)

4. **Check Google Cloud Console:**
   - Make sure billing is enabled (free tier is fine)
   - Verify API quotas haven't been exceeded
   - Check if key has proper permissions

## Quick Checklist

- [ ] Got API key from https://aistudio.google.com/app/apikey
- [ ] Added to `.env.local` as `GEMINI_API_KEY=...`
- [ ] No quotes around the key
- [ ] File is in project root
- [ ] Restarted dev server
- [ ] Tested with `/api/test-gemini`
- [ ] API enabled in Google Cloud Console

---

**After fixing, restart your server and try again!**










