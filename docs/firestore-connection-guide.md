# Cloud Firestore Connection Guide

This guide will help you connect your application to Cloud Firestore database.

## ✅ Current Status

Your application is **already configured** to connect to Firestore! The connection code is in place:
- ✅ Firebase Admin SDK initialized (`src/lib/firebase-admin.ts`)
- ✅ API endpoints ready (`src/app/api/readiness-reports/route.ts`)
- ✅ Automatic data saving after analysis (`src/app/actions.ts`)

## 🔧 Step-by-Step Connection Process

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select existing project
3. Enter project name
4. Follow the setup wizard
5. **Note your Project ID** (you'll need it)

### Step 2: Enable Cloud Firestore

1. In Firebase Console, click **"Build"** → **"Firestore Database"**
2. Click **"Create database"**
3. Choose mode:
   - **Production mode** (recommended) - Requires security rules
   - **Test mode** (for development) - Open for 30 days
4. Select **database location** (choose closest to your users):
   - Examples: `us-central`, `europe-west`, `asia-south1`
   - ⚠️ **Location cannot be changed later!**
5. Click **"Enable"**
6. Wait for database to be created (takes 1-2 minutes)

### Step 3: Get Service Account Key

1. In Firebase Console, click **gear icon** ⚙️ → **"Project settings"**
2. Go to **"Service accounts"** tab
3. Click **"Generate new private key"**
4. Click **"Generate key"** in the popup
5. A JSON file will download (e.g., `your-project-firebase-adminsdk-xxxxx.json`)
6. **Keep this file secure!** It has full admin access

### Step 4: Configure Environment Variable

1. Open the downloaded JSON file
2. **Minify it to a single line**:
   - Use [jsonformatter.org/json-minify](https://jsonformatter.org/json-minify)
   - Or use command: `cat file.json | jq -c .`
3. Open `.env.local` in your project root
4. Add the minified JSON:

```env
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"your-project-id",...}
```

**Important:**
- Must be on **one line**
- All quotes must be properly escaped
- No line breaks

### Step 5: Test the Connection

1. **Start your dev server:**
   ```bash
   npm run dev
   ```

2. **Test Firestore connection:**
   - Open browser: `http://localhost:9003/api/test-firestore`
   - Or use curl:
     ```bash
     curl http://localhost:9003/api/test-firestore
     ```

3. **Expected success response:**
   ```json
   {
     "success": true,
     "message": "✅ Firestore connection successful!",
     "projectId": "your-project-id",
     "testResults": {
       "write": "Success",
       "read": "Success",
       "delete": "Success"
     }
   }
   ```

### Step 6: Verify Data Saving

1. Go to your app: `http://localhost:9003/analyze`
2. Upload a resume and click "Check my interview readiness"
3. After analysis completes, check Firebase Console:
   - Go to **Firestore Database**
   - Look for `readinessReports` collection
   - Verify documents are being created

## 🧪 Testing Endpoints

### Test Firestore Connection
```
GET /api/test-firestore
```
Tests read/write/delete operations.

### Save Readiness Report
```
POST /api/readiness-reports
Body: { "analysisResult": {...} }
```
Saves a readiness report (called automatically after analysis).

### Get Readiness Reports
```
GET /api/readiness-reports
GET /api/readiness-reports?id=doc-id
GET /api/readiness-reports?companyName=Google&limit=10
```

## 🔍 Troubleshooting

### Error: "FIREBASE_SERVICE_ACCOUNT_KEY is not set"

**Solution:**
- Check `.env.local` exists in project root
- Verify variable name is exact: `FIREBASE_SERVICE_ACCOUNT_KEY`
- Restart dev server after adding variable

### Error: "Failed to initialize Firebase Admin"

**Solution:**
- Verify JSON is valid (use JSON validator)
- Ensure JSON is minified to single line
- Check all quotes are escaped properly
- Remove any trailing commas

### Error: "Permission denied" or "PERMISSION_DENIED"

**Solution:**
- Verify Firestore is **enabled** in Firebase Console
- Check service account has proper permissions (should be automatic)
- For test mode: Ensure it hasn't expired (30 days)
- Check Firestore security rules

### Error: "Database not found" or "NOT_FOUND"

**Solution:**
- Make sure Firestore Database is **created and enabled**
- Verify project ID matches in service account key
- Check database location is correct

### Error: "Network error" or "ECONNREFUSED"

**Solution:**
- Check internet connection
- Verify Firebase services are accessible
- Check firewall/proxy settings
- Try again after a few minutes (temporary service issue)

### Connection works but data not saving

**Solution:**
- Check browser console for errors
- Check server logs for errors
- Verify collection name is `readinessReports` (case-sensitive)
- Check Firestore security rules allow writes

## 📊 Firestore Database Structure

### Collection: `readinessReports`

**Auto-created** on first document write. No manual setup needed.

**Document Structure:**
```
readinessReports/
  ├── {auto-generated-id}/
  │   ├── resumeDataUri: string
  │   ├── resumeText: string
  │   ├── jd: string
  │   ├── companyName: string
  │   ├── readinessScores: {...}
  │   ├── gapAnalysis: {...}
  │   ├── resumeAnalysis: {...}
  │   ├── createdAt: timestamp
  │   └── updatedAt: timestamp
```

## 🔐 Security Rules (Optional)

For production, set up Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /readinessReports/{reportId} {
      // Option 1: Server-only (current setup with Admin SDK)
      allow read, write: if false;
      
      // Option 2: Authenticated users only
      // allow read, write: if request.auth != null;
      
      // Option 3: Public read, authenticated write
      // allow read: if true;
      // allow write: if request.auth != null;
    }
  }
}
```

**Note:** With Admin SDK, security rules are bypassed. Rules only apply to client SDK.

## 📝 Environment Variables Summary

**Required:**
```env
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
```

**Optional:**
```env
FIREBASE_DATABASE_ID=your-database-id  # Only if using non-default database
```

## ✅ Connection Checklist

- [ ] Firebase project created
- [ ] Firestore Database enabled
- [ ] Service account key generated
- [ ] Service account key added to `.env.local` (minified)
- [ ] Dev server restarted
- [ ] Connection test passed (`/api/test-firestore`)
- [ ] Test data save works (upload resume and analyze)
- [ ] Data visible in Firestore Console

## 🎯 Quick Start Commands

```bash
# 1. Start dev server
npm run dev

# 2. Test Firestore connection (in another terminal)
curl http://localhost:9003/api/test-firestore

# 3. Or open in browser
# http://localhost:9003/api/test-firestore
```

## 📚 Additional Resources

- [Firebase Console](https://console.firebase.google.com/)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Firebase Admin SDK Docs](https://firebase.google.com/docs/admin/setup)
- [Service Account Keys](https://firebase.google.com/docs/admin/setup#initialize-sdk)

## 🆘 Still Having Issues?

1. **Check logs:**
   - Server console for errors
   - Browser console for client errors
   - Firebase Console → Firestore → Usage tab

2. **Verify setup:**
   - Service account key is valid JSON
   - Firestore is enabled
   - Project ID matches

3. **Test connection:**
   - Use `/api/test-firestore` endpoint
   - Check response for specific error messages

4. **Common fixes:**
   - Restart dev server
   - Re-download service account key
   - Double-check environment variable format

---

**Your Firestore connection is ready!** Once you complete the setup steps above, data will automatically save when users analyze their resumes.










