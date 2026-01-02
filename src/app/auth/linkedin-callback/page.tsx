'use client';

import { useEffect, Suspense } from "react";
import { signInWithCustomToken } from "firebase/auth";
import { useRouter, useSearchParams } from "next/navigation";
import { getFirebaseAuth } from "@/lib/firebase-client";

function LinkedInCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (!token) {
      console.error('No token provided in callback');
      router.replace('/login?error=no_token');
      return;
    }

    // Get Firebase Auth instance
    const auth = getFirebaseAuth();
    
    console.log('Attempting to sign in with custom token...');
    
    signInWithCustomToken(auth, token)
      .then((userCredential) => {
        const user = userCredential.user;
        console.log('✅ Signed in successfully', { 
          userId: user.uid,
          email: user.email,
          displayName: user.displayName
        });
        
        // Redirect to analyze page
        router.replace('/analyze');
      })
      .catch((err: any) => {
        console.error("Firebase signInWithCustomToken error", err);
        console.error("Error code:", err.code);
        console.error("Error message:", err.message);
        console.error("Full error:", err);
        
        // More specific error handling
        if (err.code === 'auth/invalid-custom-token') {
          router.replace('/login?error=invalid_token');
        } else if (err.code === 'auth/custom-token-mismatch') {
          router.replace('/login?error=token_mismatch');
        } else if (err.code === 'auth/configuration-not-found') {
          router.replace('/login?error=auth_config_error');
        } else {
          router.replace('/login?error=signin');
        }
      });
  }, [router, searchParams]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <p className="text-lg">Signing you in...</p>
        <p className="text-sm text-muted-foreground mt-2">Please wait</p>
      </div>
    </div>
  );
}

export default function LinkedInCallbackPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p>Loading...</p>
        </div>
      </div>
    }>
      <LinkedInCallbackContent />
    </Suspense>
  );
}

