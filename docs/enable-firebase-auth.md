# Enable Firebase Authentication - Step by Step

## 🔴 Error: `auth/configuration-not-found`

This error means **Firebase Authentication is not enabled** in your Firebase Console.

## ✅ Solution: Enable Firebase Authentication

### Step 1: Go to Firebase Console
1. Open: https://console.firebase.google.com/
2. Select your project: **studio-2115950098-7bfcf**

### Step 2: Navigate to Authentication
1. In the left sidebar, click **"Authentication"**
2. If you see **"Get started"** button, click it first
3. This will enable Firebase Authentication for your project

### Step 3: Enable Email/Password Sign-in Method
1. Click on the **"Sign-in method"** tab (at the top)
2. You'll see a list of sign-in providers
3. Find **"Email/Password"** in the list
4. Click on **"Email/Password"**
5. Toggle the **"Enable"** switch to **ON**
6. Click **"Save"** button

### Step 4: Verify It's Enabled
After saving, you should see:
- ✅ Email/Password shows as "Enabled"
- ✅ Status shows as "Active"

### Step 5: Restart Your Dev Server
1. Stop your dev server (Ctrl+C in terminal)
2. Start it again:
   ```bash
   npm run dev
   ```

### Step 6: Test LinkedIn Authentication
1. Go to your app: http://localhost:9003
2. Click the LinkedIn sign-in button
3. Complete the LinkedIn authentication
4. You should now be signed in successfully! ✅

## Why This Is Required

Firebase **custom tokens** (which we use for LinkedIn auth) require:
- ✅ Firebase Authentication to be enabled
- ✅ Email/Password sign-in method to be enabled (even if you don't use email/password directly)

This is a Firebase requirement - custom tokens won't work without Authentication enabled.

## Direct Links

- **Firebase Console:** https://console.firebase.google.com/
- **Your Project:** https://console.firebase.google.com/project/studio-2115950098-7bfcf
- **Authentication:** https://console.firebase.google.com/project/studio-2115950098-7bfcf/authentication
- **Sign-in Methods:** https://console.firebase.google.com/project/studio-2115950098-7bfcf/authentication/providers

## Troubleshooting

### If "Get started" doesn't appear:
- Authentication might already be enabled
- Go directly to "Sign-in method" tab
- Enable Email/Password if it's not already enabled

### If Email/Password is already enabled:
- Check that your Firebase project ID matches: `studio-2115950098-7bfcf`
- Verify your `.env.local` has correct `NEXT_PUBLIC_FIREBASE_*` variables
- Clear browser cache and try again

### Still getting the error?
1. Check browser console (F12) for exact error message
2. Verify Firebase project ID in `.env.local` matches Firebase Console
3. Make sure you restarted the dev server after enabling Authentication







