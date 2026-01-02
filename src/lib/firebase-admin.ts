import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { getAuth, Auth } from 'firebase-admin/auth';

let app: App | undefined;
let db: Firestore | undefined;
let admin: Auth | undefined;

export function getFirebaseAdmin(): { app: App; db: Firestore; admin: Auth } {
  if (app && db && admin) {
    return { app, db, admin };
  }

  // Check if Firebase Admin is already initialized
  const existingApps = getApps();
  if (existingApps.length > 0) {
    app = existingApps[0];
    db = getFirestore(app);
    admin = getAuth(app);
    return { app, db, admin };
  }

  // Initialize Firebase Admin
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  
  if (!serviceAccount) {
    throw new Error(
      'FIREBASE_SERVICE_ACCOUNT_KEY is not set in environment variables. ' +
      'Please provide your Firebase service account key as a JSON string.'
    );
  }

  try {
    // Parse the service account key from environment variable
    const serviceAccountKey = JSON.parse(serviceAccount);
    
    app = initializeApp({
      credential: cert(serviceAccountKey),
      projectId: serviceAccountKey.project_id,
    });

    // Initialize Firestore with optional database ID (for multi-database support)
    // If you have a specific database (not default), set FIREBASE_DATABASE_ID in .env.local
    const databaseId = process.env.FIREBASE_DATABASE_ID;
    db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
    admin = getAuth(app);
    
    return { app, db, admin };
  } catch (error: any) {
    throw new Error(
      `Failed to initialize Firebase Admin: ${error.message}. ` +
      'Please check that FIREBASE_SERVICE_ACCOUNT_KEY is valid JSON.'
    );
  }
}

export { db };

// Export admin and adminDb for convenience (used in LinkedIn callback)
export function getAdmin() {
  const { admin } = getFirebaseAdmin();
  return admin;
}

export function getAdminDb() {
  const { db } = getFirebaseAdmin();
  return db;
}

