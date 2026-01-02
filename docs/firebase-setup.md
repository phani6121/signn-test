# Firebase Setup Guide

This guide explains how to set up Firebase for storing interview readiness reports.

## Prerequisites

1. A Firebase project (create one at [Firebase Console](https://console.firebase.google.com/))
2. Firebase Admin SDK service account key

## Setup Steps

### 1. Get Firebase Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project (or create a new one)
3. Click the gear icon ⚙️ next to "Project Overview"
4. Select "Project settings"
5. Go to the "Service accounts" tab
6. Click "Generate new private key"
7. A JSON file will be downloaded - **keep this secure!**

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory of your project:

```env
# Gemini API Key (required for AI analysis)
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Service Account Key (required for database)
# Copy the entire JSON content from the downloaded file
# and minify it to a single line
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"your-project-id","private_key_id":"...","private_key":"...","client_email":"...","client_id":"...","auth_uri":"...","token_uri":"...","auth_provider_x509_cert_url":"...","client_x509_cert_url":"..."}

# Optional: App URL
NEXT_PUBLIC_APP_URL=http://localhost:9003

# Node Environment
NODE_ENV=development
```

### 3. Minify JSON Service Account Key

The `FIREBASE_SERVICE_ACCOUNT_KEY` must be a single-line JSON string. You can:

- Use an online JSON minifier like [jsonformatter.org](https://jsonformatter.org/json-minify)
- Or use a command-line tool:
  ```bash
  cat service-account-key.json | jq -c .
  ```

**Important**: Make sure to:
- Remove all newlines
- Keep all quotes escaped properly
- The entire JSON should be on one line

### 4. Enable Firestore

1. In Firebase Console, go to "Build" > "Firestore Database"
2. Click "Create database"
3. Start in **production mode** (or test mode for development)
4. Choose a location for your database
5. Click "Enable"

### 5. Set Up Firestore Security Rules (Optional)

For development, you can use test mode. For production, set up proper security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /readinessReports/{reportId} {
      // Allow read/write for authenticated users only
      allow read, write: if request.auth != null;
      
      // Or for server-side only (recommended):
      // allow read, write: if false; // Only accessible via Admin SDK
    }
  }
}
```

## How It Works

### Automatic Data Storage

When a user clicks "Check my interview readiness" button:

1. The resume is analyzed
2. Job description is processed (or generated)
3. Readiness scores are calculated
4. Gap analysis is performed
5. **All data is automatically saved to Firestore** in the `readinessReports` collection

### Data Structure

Each document in `readinessReports` contains:

```typescript
{
  resumeDataUri: string;        // Base64 encoded PDF
  resumeText?: string;          // Extracted text from resume
  jd: string;                   // Job description
  companyName: string;           // Target company name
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

## API Endpoints

### POST `/api/readiness-reports`

Saves a readiness report to Firestore.

**Request Body:**
```json
{
  "analysisResult": {
    "resumeAnalysis": {...},
    "readinessScores": {...},
    "gapAnalysis": {...},
    "jd": "...",
    "companyName": "...",
    "resumeDataUri": "..."
  }
}
```

**Response:**
```json
{
  "success": true,
  "reportId": "document-id",
  "message": "Readiness report saved successfully",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### GET `/api/readiness-reports`

Retrieves readiness reports from Firestore.

**Query Parameters:**
- `id` (optional): Get a specific report by ID
- `companyName` (optional): Filter by company name
- `limit` (optional): Maximum number of results (default: 10)

**Examples:**
- Get all reports: `GET /api/readiness-reports`
- Get specific report: `GET /api/readiness-reports?id=abc123`
- Get reports for a company: `GET /api/readiness-reports?companyName=Google&limit=5`

**Response:**
```json
{
  "success": true,
  "reports": [...],
  "count": 10
}
```

## Troubleshooting

### Error: "FIREBASE_SERVICE_ACCOUNT_KEY is not set"

- Make sure `.env.local` exists in the root directory
- Verify the environment variable name is exactly `FIREBASE_SERVICE_ACCOUNT_KEY`
- Restart your development server after adding the variable

### Error: "Failed to initialize Firebase Admin"

- Check that the JSON is valid and properly minified (single line)
- Verify all quotes are escaped correctly
- Make sure the service account key hasn't expired

### Error: "Permission denied"

- Check Firestore security rules
- Verify the service account has proper permissions in Firebase Console
- For development, you can temporarily use test mode

### Data not saving

- Check browser console and server logs for errors
- Verify Firestore is enabled in Firebase Console
- Check that the collection name is `readinessReports` (case-sensitive)

## Security Notes

⚠️ **Important Security Considerations:**

1. **Never commit `.env.local`** - It's already in `.gitignore`
2. **Never expose service account keys** - They have full admin access
3. **Use environment variables** - Don't hardcode credentials
4. **Set up proper Firestore rules** - Restrict access appropriately
5. **Rotate keys regularly** - Generate new keys if compromised

## Next Steps

After setup, you can:
- View saved reports in Firebase Console > Firestore Database
- Query reports using the API endpoints
- Build analytics dashboards using the stored data
- Export data for further analysis










