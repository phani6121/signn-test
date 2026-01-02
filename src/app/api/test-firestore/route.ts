import { NextRequest, NextResponse } from 'next/server';
import { getFirebaseAdmin } from '@/lib/firebase-admin';

export async function GET(request: NextRequest) {
  try {
    // Check if service account key is configured
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    
    if (!serviceAccountKey) {
      return NextResponse.json({
        success: false,
        error: 'FIREBASE_SERVICE_ACCOUNT_KEY not found in environment variables',
        hint: 'Make sure to set FIREBASE_SERVICE_ACCOUNT_KEY in your .env.local file',
        serviceAccountKeyPresent: false,
      }, { status: 400 });
    }

    // Initialize Firebase Admin and get Firestore
    const { app, db } = getFirebaseAdmin();
    
    // Test Firestore connection by writing and reading a test document
    const testCollection = 'connectionTest';
    const testDocId = `test-${Date.now()}`;
    const testData = {
      message: 'Firestore connection test',
      timestamp: new Date().toISOString(),
      testId: testDocId,
    };

    // Write test document
    await db.collection(testCollection).doc(testDocId).set(testData);
    
    // Read test document
    const doc = await db.collection(testCollection).doc(testDocId).get();
    
    if (!doc.exists) {
      return NextResponse.json({
        success: false,
        error: 'Failed to read test document from Firestore',
        hint: 'Check Firestore permissions and database configuration',
      }, { status: 500 });
    }

    const docData = doc.data();
    
    // Clean up test document
    await db.collection(testCollection).doc(testDocId).delete();

    // Get project info
    const projectId = app.options.projectId;
    const serviceAccountInfo = JSON.parse(serviceAccountKey);
    const clientEmail = serviceAccountInfo.client_email;

    return NextResponse.json({
      success: true,
      message: '✅ Firestore connection successful!',
      serviceAccountKeyPresent: true,
      projectId: projectId,
      clientEmail: clientEmail,
      testResults: {
        write: 'Success',
        read: 'Success',
        delete: 'Success',
        documentId: testDocId,
        data: docData,
      },
      timestamp: new Date().toISOString(),
      nextSteps: [
        'Firestore is connected and ready to use',
        'The readinessReports collection will be created automatically on first use',
        'You can now use the /api/readiness-reports endpoint to save data',
      ],
    });

  } catch (error: any) {
    console.error('Firestore connection test error:', error);
    
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    
    // Parse error to provide helpful hints
    let hint = 'Check your Firebase configuration and network connection';
    
    if (error.message?.includes('FIREBASE_SERVICE_ACCOUNT_KEY')) {
      hint = 'Please check that FIREBASE_SERVICE_ACCOUNT_KEY is set in .env.local';
    } else if (error.message?.includes('JSON')) {
      hint = 'Invalid JSON in FIREBASE_SERVICE_ACCOUNT_KEY. Make sure it\'s minified to a single line.';
    } else if (error.message?.includes('permission') || error.message?.includes('PERMISSION_DENIED')) {
      hint = 'Permission denied. Check that Firestore is enabled and service account has proper permissions.';
    } else if (error.message?.includes('not found') || error.message?.includes('NOT_FOUND')) {
      hint = 'Firestore database not found. Make sure Firestore is enabled in Firebase Console.';
    } else if (error.message?.includes('network') || error.message?.includes('ECONNREFUSED')) {
      hint = 'Network error. Check your internet connection and Firebase service availability.';
    }
    
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to connect to Firestore',
      serviceAccountKeyPresent: !!serviceAccountKey,
      hint: hint,
      fullError: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    }, { status: 500 });
  }
}




