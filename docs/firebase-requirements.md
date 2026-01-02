# Firebase Requirements Checklist

This document lists all Firebase-related items needed for this application.

## 📦 Installed Packages

The following Firebase packages are already installed in `package.json`:

1. **`firebase`** (v11.9.1) - Client-side Firebase SDK
   - Currently installed but not actively used
   - Can be used for client-side Firebase features if needed

2. **`firebase-admin`** (v13.6.0) - Server-side Firebase Admin SDK
   - ✅ **ACTIVELY USED** - Required for server-side database operations
   - Used in: `src/lib/firebase-admin.ts`
   - Used in: `src/app/api/readiness-reports/route.ts`
   - Used in: `src/app/actions.ts`

## 🔧 Configuration Files

### 1. Environment Variables (`.env.local`)

**Required:**
```env
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
```

**How to get it:**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Project Settings → Service Accounts tab
4. Click "Generate new private key"
5. Download JSON file
6. Minify to single line
7. Add to `.env.local`

### 2. Firebase Admin Initialization

**File:** `src/lib/firebase-admin.ts`
- Initializes Firebase Admin SDK
- Reads service account key from environment
- Provides `getFirebaseAdmin()` function
- ✅ **Already created**

## 🗄️ Firebase Services Needed

### 1. Firestore Database (REQUIRED)

**Status:** Must be enabled in Firebase Console

**Steps to enable:**
1. Go to Firebase Console
2. Click "Build" → "Firestore Database"
3. Click "Create database"
4. Choose:
   - **Production mode** (recommended) or **Test mode** (for development)
   - Database location (choose closest to your users)
5. Click "Enable"

**Collection used:**
- `readinessReports` - Automatically created when first document is saved

**Data stored:**
- Resume (base64 PDF)
- Job Description (JD)
- Readiness scores
- Gap analysis
- Timestamps

### 2. Firebase Authentication (OPTIONAL - Not currently used)

**Status:** Not required for current implementation
- Can be added later for user authentication
- Would enable user-specific data storage

### 3. Firebase Storage (OPTIONAL - Not currently used)

**Status:** Not required for current implementation
- Could be used to store resume PDFs instead of base64 in Firestore
- Would reduce Firestore document size

## 📁 Files Using Firebase

### Server-Side Files:

1. **`src/lib/firebase-admin.ts`**
   - Firebase Admin initialization
   - Exports `getFirebaseAdmin()` function

2. **`src/app/api/readiness-reports/route.ts`**
   - POST: Saves readiness reports to Firestore
   - GET: Retrieves readiness reports from Firestore

3. **`src/app/actions.ts`**
   - `analyzeResume()` function saves data to Firebase after analysis

## 🔐 Security & Permissions

### Firestore Security Rules

**Current setup:** Uses Admin SDK (bypasses security rules)

**Recommended rules for production:**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /readinessReports/{reportId} {
      // Option 1: Only server-side access (current setup)
      allow read, write: if false; // Only Admin SDK can access
      
      // Option 2: Authenticated users only (if adding auth)
      // allow read, write: if request.auth != null;
      
      // Option 3: Public read, authenticated write
      // allow read: if true;
      // allow write: if request.auth != null;
    }
  }
}
```

### Service Account Permissions

The service account key needs:
- ✅ Firestore: Read/Write access (automatically granted)
- ✅ Project: Basic access (automatically granted)

## 📊 Database Schema

### Collection: `readinessReports`

**Document Structure:**
```typescript
{
  resumeDataUri: string;           // Base64 encoded PDF
  resumeText?: string;               // Extracted text
  jd: string;                       // Job description
  companyName: string;               // Target company
  readinessScores: {
    overallReadinessScore: number;
    coreTechMatch: number;
    ecosystemToolMatch: number;
    seniorityDomainMatch: number;
    seniorityReasoning: string;
  };
  gapAnalysis: {
    criticalGaps: string[];
    missingCompetency: string;
    keywordSuggestions: string[];
    bridgeAction: {
      quickFix: string;
      longTermGoal: string;
    };
    warmupQuestions: string[];
  };
  resumeAnalysis: {
    skills?: string[];
    resumeText?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

## ✅ Setup Checklist

- [ ] Create Firebase project at [console.firebase.google.com](https://console.firebase.google.com/)
- [ ] Enable Firestore Database
- [ ] Generate service account key
- [ ] Add `FIREBASE_SERVICE_ACCOUNT_KEY` to `.env.local`
- [ ] (Optional) Set up Firestore security rules
- [ ] Test by running the app and clicking "Check my interview readiness"
- [ ] Verify data appears in Firestore Console

## 🧪 Testing Firebase Connection

### Test 1: Check Environment Variable
```bash
# In your terminal
echo $FIREBASE_SERVICE_ACCOUNT_KEY
```

### Test 2: Check API Endpoint
```bash
# Start your dev server
npm run dev

# In another terminal, test the endpoint
curl http://localhost:9003/api/readiness-reports
```

### Test 3: Check Firestore Console
1. Go to Firebase Console
2. Firestore Database
3. Check if `readinessReports` collection exists
4. Verify documents are being created

## 🚨 Common Issues

### Issue: "FIREBASE_SERVICE_ACCOUNT_KEY is not set"
**Solution:** 
- Check `.env.local` exists
- Verify variable name is exact
- Restart dev server

### Issue: "Failed to initialize Firebase Admin"
**Solution:**
- Verify JSON is valid and minified
- Check all quotes are escaped
- Ensure JSON is on single line

### Issue: "Permission denied"
**Solution:**
- Check Firestore is enabled
- Verify service account has permissions
- Check Firestore security rules

### Issue: "Collection not found"
**Solution:**
- Collection is auto-created on first write
- No manual creation needed
- Check if data is actually being saved

## 📝 Summary

**What you NEED:**
1. ✅ Firebase project (create one)
2. ✅ Firestore Database enabled
3. ✅ Service account key in `.env.local`
4. ✅ Packages already installed (`firebase-admin`)

**What you DON'T need:**
- ❌ Firebase Authentication (optional)
- ❌ Firebase Storage (optional)
- ❌ Manual collection creation (auto-created)
- ❌ Client-side Firebase config (using Admin SDK only)

**Current Status:**
- ✅ Code is ready
- ✅ Dependencies installed
- ⏳ Waiting for Firebase project setup
- ⏳ Waiting for service account key










