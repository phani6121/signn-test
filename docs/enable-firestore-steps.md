# Enable Firestore Database - Step by Step

## Quick Steps to Enable Firestore

### Step 1: Go to Firebase Console
1. Open: https://console.firebase.google.com/project/tuition-teacher-7682f/firestore
2. Or navigate: Firebase Console → Select project `tuition-teacher-7682f` → Build → Firestore Database

### Step 2: Create Database
1. Click the **"Create database"** button (or "Get started" if first time)
2. You'll see a setup wizard

### Step 3: Choose Security Rules
Choose one:

**Option A: Production Mode (Recommended)**
- More secure
- Requires security rules
- Good for production apps
- Click **"Next"**

**Option B: Test Mode (For Development)**
- Open for 30 days
- Good for testing
- Less secure
- Click **"Next"**

### Step 4: Select Database Location
Choose a location closest to your users:
- **us-central** (Iowa, USA)
- **europe-west** (Belgium)
- **asia-south1** (Mumbai, India)
- **asia-southeast1** (Singapore)
- Or any other region

⚠️ **Important:** Location cannot be changed later!

### Step 5: Enable
1. Click **"Enable"**
2. Wait 1-2 minutes for database to be created
3. You'll see the Firestore Database interface

## Verify Firestore is Enabled

After enabling, you should see:
- Firestore Database page with empty collections
- "Start collection" button
- Database location shown at top

## Test Your Connection

After enabling Firestore:

1. **Restart your dev server:**
   ```bash
   # Stop server (Ctrl+C)
   npm run dev
   ```

2. **Test connection:**
   - Visit: `http://localhost:9003/api/test-firestore`
   - Should see: `"✅ Firestore connection successful!"`

3. **Test data saving:**
   - Go to: `http://localhost:9003/analyze`
   - Upload resume and analyze
   - Check Firebase Console → Firestore → `readinessReports` collection

## Direct Links

- **Firestore Console:** https://console.firebase.google.com/project/tuition-teacher-7682f/firestore
- **Project Settings:** https://console.firebase.google.com/project/tuition-teacher-7682f/settings/general

## Troubleshooting

### "Create database" button not showing
- Make sure you're in the correct project: `tuition-teacher-7682f`
- Check you have proper permissions
- Try refreshing the page

### Database creation taking too long
- Normal: Takes 1-2 minutes
- Wait and refresh the page
- Check Firebase status page if issues persist

### Can't select location
- Make sure billing is enabled (free tier is fine)
- Some locations may not be available
- Try a different location

## After Enabling

Once Firestore is enabled:
- ✅ Your app can save data automatically
- ✅ Collections will be created automatically on first use
- ✅ You can view data in Firebase Console
- ✅ Ready to use!

## Security Rules (Optional)

After enabling, you can set up security rules:

1. Go to Firestore Database
2. Click "Rules" tab
3. Add rules (or leave default for now)

Example rules:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /readinessReports/{reportId} {
      // Server-side only (Admin SDK bypasses rules)
      allow read, write: if false;
    }
  }
}
```

---

**That's it!** Once enabled, your app will automatically save data to Firestore.










