import { getFirebaseAdmin } from '@/lib/firebase-admin';
import { createLogger } from '@/lib/logger';

const logger = createLogger("FIRESTORE");

export interface UserData {
  linkedinId: string;
  email: string;
  displayName: string;
  photoURL: string;
  linkedinAccessToken?: string;
  linkedinIdToken?: string;
  linkedinTokenExpiry?: number;
  isNewUser?: boolean;
}

/**
 * Save or update user data in Firestore users collection
 */
export async function saveUserToFirestore(userData: UserData): Promise<void> {
  logger.start("saveUserToFirestore", { 
    linkedinId: userData.linkedinId,
    email: userData.email,
    isNewUser: userData.isNewUser 
  });
  
  try {
    logger.step("Initializing Firebase Admin", {});
    const { db } = getFirebaseAdmin();
    logger.success("Firebase Admin Initialized", {});
    
    logger.step("Preparing User Data", {});
    const userDoc = {
      linkedinId: userData.linkedinId,
      email: userData.email,
      displayName: userData.displayName,
      photoURL: userData.photoURL,
      linkedinAccessToken: userData.linkedinAccessToken || null,
      linkedinIdToken: userData.linkedinIdToken || null,
      linkedinTokenExpiry: userData.linkedinTokenExpiry || null,
      updatedAt: new Date(),
      ...(userData.isNewUser && { createdAt: new Date() }),
    };
    
    logger.step("Saving to Firestore", { collection: 'users', linkedinId: userData.linkedinId });
    // Use linkedinId as the document ID for easy lookup
    await db.collection('users').doc(userData.linkedinId).set(userDoc, { merge: true });
    
    logger.success("User Data Saved to Firestore", { 
      linkedinId: userData.linkedinId,
      email: userData.email,
      isNewUser: userData.isNewUser 
    });
    
    logger.end("saveUserToFirestore", { success: true, linkedinId: userData.linkedinId });
  } catch (error: any) {
    logger.error("Failed to Save User to Firestore", error);
    throw error;
  }
}

/**
 * Get user data from Firestore by LinkedIn ID
 */
export async function getUserFromFirestore(linkedinId: string): Promise<UserData | null> {
  logger.start("getUserFromFirestore", { linkedinId });
  
  try {
    logger.step("Initializing Firebase Admin", {});
    const { db } = getFirebaseAdmin();
    logger.success("Firebase Admin Initialized", {});
    
    logger.step("Fetching User from Firestore", { collection: 'users', linkedinId });
    const userDoc = await db.collection('users').doc(linkedinId).get();
    
    if (!userDoc.exists) {
      logger.warning("User Not Found", { linkedinId });
      return null;
    }
    
    const userData = userDoc.data() as UserData;
    logger.success("User Retrieved from Firestore", { linkedinId, email: userData.email });
    logger.end("getUserFromFirestore", { success: true, linkedinId });
    
    return userData;
  } catch (error: any) {
    logger.error("Failed to Get User from Firestore", error);
    throw error;
  }
}

