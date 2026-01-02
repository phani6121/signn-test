// Client-side Firebase configuration
// This is for client-side Firebase SDK (if needed in the future)
// Currently, the app uses Firebase Admin SDK on the server side

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { getStorage, FirebaseStorage } from 'firebase/storage';

// Get Firebase config from environment variables or use defaults
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyBsfb-q45sZ82pOhn38AXUseDJ6wQkaowU",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "studio-2115950098-7bfcf.firebaseapp.com",
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL || "https://studio-2115950098-7bfcf-default-rtdb.firebaseio.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "studio-2115950098-7bfcf",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "studio-2115950098-7bfcf.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "48939873976",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:48939873976:web:80d8f0831ef888c0a4264d",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-3BT29C5DLB"
};

// Initialize Firebase (only if not already initialized)
let app: FirebaseApp | undefined;
let db: Firestore | undefined;
let auth: Auth | undefined;
let storage: FirebaseStorage | undefined;

if (typeof window !== 'undefined') {
  // Only initialize on client side
  const existingApps = getApps();
  if (existingApps.length === 0) {
    app = initializeApp(firebaseConfig);
  } else {
    app = existingApps[0];
  }
  
  db = getFirestore(app);
  auth = getAuth(app);
  storage = getStorage(app);
}

// Export getter functions to ensure auth is always available on client
export function getFirebaseAuth(): Auth {
  if (typeof window === 'undefined') {
    throw new Error('Firebase Auth can only be used on the client side');
  }
  if (!auth) {
    const existingApps = getApps();
    const appInstance = existingApps.length > 0 ? existingApps[0] : initializeApp(firebaseConfig);
    auth = getAuth(appInstance);
  }
  return auth;
}

export { app, db, auth, storage, firebaseConfig };


