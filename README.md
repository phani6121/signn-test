# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Environment Variables Setup

1. **Create `.env.local` file** in the root directory:
   ```bash
   cp .env.example .env.local
   ```

2. **Add your Gemini API Key**:
   - Get your API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Add it to `.env.local`:
     ```env
     GEMINI_API_KEY=your_api_key_here
     ```

   Or use `GOOGLE_API_KEY` instead:
   ```env
   GOOGLE_API_KEY=your_api_key_here
   ```

3. **Add Firebase Configuration**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Select your project (or create a new one)
   - Go to Project Settings > Service Accounts
   - Click "Generate new private key"
   - Download the JSON file
   - Copy the entire JSON content and minify it to a single line
   - Add it to `.env.local`:
     ```env
     FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"your-project-id",...}
     ```
   
   **Note**: The JSON must be on a single line. You can use an online JSON minifier.

4. **Required Environment Variables**:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
   NODE_ENV=development
   ```

The `.env.local` file is gitignored and won't be committed to version control.

## Firebase Collections

The application automatically creates and uses the following Firestore collections:

- **`readinessReports`**: Stores interview readiness analysis results including:
  - Resume data (base64 encoded PDF)
  - Job description (JD)
  - Readiness scores (overall, core tech, ecosystem, seniority)
  - Gap analysis (critical gaps, missing competencies, keyword suggestions)
  - Bridge actions and warmup questions
  - Timestamps (createdAt, updatedAt)

## API Endpoints

- **POST `/api/readiness-reports`**: Saves a readiness report to Firestore
- **GET `/api/readiness-reports`**: Retrieves readiness reports
  - Query params: `id` (specific report), `companyName` (filter by company), `limit` (max results, default 10)
