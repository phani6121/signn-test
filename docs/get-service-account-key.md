# Get Service Account Key for Your Firebase Project

Your Firebase Project: **tuition-teacher-7682f**

## Quick Steps to Get Service Account Key

### Step 1: Go to Firebase Console
1. Open: https://console.firebase.google.com/
2. Select your project: **tuition-teacher-7682f**

### Step 2: Navigate to Service Accounts
1. Click the **gear icon** ⚙️ next to "Project Overview"
2. Select **"Project settings"**
3. Click on the **"Service accounts"** tab

### Step 3: Generate New Private Key
1. You'll see a section titled "Firebase Admin SDK"
2. Click the button: **"Generate new private key"**
3. A warning popup will appear - click **"Generate key"**
4. A JSON file will download (e.g., `tuition-teacher-7682f-firebase-adminsdk-xxxxx.json`)

### Step 4: Minify the JSON
The JSON file has multiple lines. You need to convert it to a **single line**.

**Option A: Online Tool (Easiest)**
1. Open the downloaded JSON file in a text editor
2. Copy all the content
3. Go to: https://jsonformatter.org/json-minify
4. Paste the JSON
5. Click "Minify"
6. Copy the minified result (single line)

**Option B: Command Line (if you have jq installed)**
```bash
cat tuition-teacher-7682f-firebase-adminsdk-xxxxx.json | jq -c .
```

### Step 5: Add to .env.local
1. Open `.env.local` in your project root
2. Add or update this line:
   ```env
   FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"tuition-teacher-7682f",...}
   ```
3. Paste the entire minified JSON as the value
4. **Important:** Must be on one line, no line breaks!

### Step 6: Verify Firestore is Enabled
1. In Firebase Console, go to **"Build"** → **"Firestore Database"**
2. If you see "Create database", click it and enable Firestore
3. If Firestore is already enabled, you're good!

### Step 7: Test Connection
1. Start your dev server:
   ```bash
   npm run dev
   ```
2. Test the connection:
   - Open: http://localhost:9003/api/test-firestore
   - Or use curl:
     ```bash
     curl http://localhost:9003/api/test-firestore
     ```
3. You should see: `"✅ Firestore connection successful!"`

## Example .env.local Format

```env
# Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Service Account Key (minified JSON on one line)
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"tuition-teacher-7682f","private_key_id":"abc123...","private_key":"-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n","client_email":"firebase-adminsdk-xxxxx@tuition-teacher-7682f.iam.gserviceaccount.com","client_id":"123456789","auth_uri":"https://accounts.google.com/o/oauth2/auth","token_uri":"https://oauth2.googleapis.com/token","auth_provider_x509_cert_url":"https://www.googleapis.com/oauth2/v1/certs","client_x509_cert_url":"https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-xxxxx%40tuition-teacher-7682f.iam.gserviceaccount.com"}

# Optional
NODE_ENV=development
```

## What the Service Account Key Looks Like

The downloaded JSON file contains:
```json
{
  "type": "service_account",
  "project_id": "tuition-teacher-7682f",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@tuition-teacher-7682f.iam.gserviceaccount.com",
  "client_id": "...",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "..."
}
```

After minifying, it becomes one line:
```json
{"type":"service_account","project_id":"tuition-teacher-7682f","private_key_id":"...","private_key":"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n","client_email":"...","client_id":"...","auth_uri":"...","token_uri":"...","auth_provider_x509_cert_url":"...","client_x509_cert_url":"..."}
```

## Security Notes

⚠️ **Important:**
- Never commit `.env.local` to git (it's already in `.gitignore`)
- Never share your service account key publicly
- The service account key has **full admin access** to your Firebase project
- If compromised, delete it and generate a new one

## Troubleshooting

### "FIREBASE_SERVICE_ACCOUNT_KEY is not set"
- Check `.env.local` exists in project root
- Verify variable name is exact: `FIREBASE_SERVICE_ACCOUNT_KEY`
- Restart dev server after adding

### "Failed to initialize Firebase Admin"
- Check JSON is valid (use JSON validator)
- Ensure it's minified to one line
- Verify all quotes are escaped
- Check project_id matches: `tuition-teacher-7682f`

### "Permission denied"
- Verify Firestore is enabled in Firebase Console
- Check service account has permissions (should be automatic)
- Verify you're using the correct project

## Next Steps

Once you've added the service account key:
1. ✅ Restart your dev server
2. ✅ Test connection: http://localhost:9003/api/test-firestore
3. ✅ Try uploading a resume and analyzing it
4. ✅ Check Firestore Console to see saved data

Your project is ready! Just need the service account key to complete the connection.










