import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdmin } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const errorDescription = url.searchParams.get("error_description");
  const returnedState = url.searchParams.get("state");
  const stateCookieName = process.env.STATE_COOKIE_NAME || "linkedin_oauth_state";
  
  // Check if LinkedIn returned an error
  if (error) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    console.error('LinkedIn OAuth error:', {
      error,
      errorDescription,
      state: returnedState,
    });
    // Map LinkedIn errors to our error codes
    if (error === 'invalid_scope_error') {
      return NextResponse.redirect(`${frontendUrl}/login?error=invalid_scope`);
    }
    return NextResponse.redirect(`${frontendUrl}/login?error=linkedin_error`);
  }
  
  // Get state from cookie using req.cookies (works in Route Handlers)
  const cookieState = req.cookies.get(stateCookieName)?.value;
  
  // Debug logging
  if (process.env.NODE_ENV === 'development') {
    console.log('LinkedIn Callback Debug:', {
      hasCode: !!code,
      hasState: !!returnedState,
      hasCookieState: !!cookieState,
      cookieState: cookieState?.substring(0, 8) + '...',
      returnedState: returnedState?.substring(0, 8) + '...',
      valid: cookieState === returnedState,
    });
  }

  // Validate state first
  if (!returnedState || !cookieState || cookieState !== returnedState) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    console.error('State validation failed:', {
      hasState: !!returnedState,
      hasCookieState: !!cookieState,
      cookieState,
      returnedState,
      valid: cookieState === returnedState,
    });
    return NextResponse.redirect(`${frontendUrl}/login?error=invalid_state`);
  }

  // Check if code is present (LinkedIn should have sent it)
  if (!code) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    console.error('No authorization code received from LinkedIn:', {
      hasCode: false,
      hasState: !!returnedState,
      state: returnedState,
    });
    return NextResponse.redirect(`${frontendUrl}/login?error=no_code`);
  }

  try {
    // Exchange code for access token
    const tokenRes = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: process.env.LINKEDIN_REDIRECT_URI!,
        client_id: process.env.LINKEDIN_CLIENT_ID!,
        client_secret: process.env.LINKEDIN_CLIENT_SECRET!,
      }),
    });

    if (!tokenRes.ok) {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      return NextResponse.redirect(`${frontendUrl}/login?error=token_exchange_failed`);
    }

    const tokenJson = await tokenRes.json();
    const accessToken = tokenJson.access_token;
    
    if (!accessToken) {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      return NextResponse.redirect(`${frontendUrl}/login?error=no_access_token`);
    }

    // Fetch user profile
    const profileRes = await fetch("https://api.linkedin.com/v2/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!profileRes.ok) {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      return NextResponse.redirect(`${frontendUrl}/login?error=profile_fetch_failed`);
    }

    const profile = await profileRes.json();
    const linkedinId = profile?.sub;
    
    if (!linkedinId) {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      return NextResponse.redirect(`${frontendUrl}/login?error=no_profile`);
    }

    const uid = `linkedin:${linkedinId}`;
    
    // Get Firebase Admin
    const { app, db, admin } = getFirebaseAdmin();
    const adminDb = db;

    // Create or get user
    let isNewUser = false;
    try {
      await admin.getUser(uid);
    } catch (err) {
      await admin.createUser({
        uid,
        displayName: profile.name || undefined,
        email: profile.email || undefined,
        photoURL: profile.picture || undefined,
      });
      isNewUser = true;
    }

    // Store LinkedIn data in Firestore
    const userRef = adminDb.collection('users').doc(uid);
    await userRef.set({
      email: profile.email || '',
      displayName: profile.name || 'LinkedIn User',
      photoURL: profile.picture || '',
      linkedinId: linkedinId,
      linkedinAccessToken: accessToken,
      linkedinTokenExpiry: Date.now() + (tokenJson.expires_in * 1000),
      lastLogin: new Date(),
    }, { merge: true });

    // Create custom token for Firebase
    const customToken = await admin.createCustomToken(uid, { 
      provider: "linkedin",
      linkedinId
    });

    // Redirect to frontend callback page
    const frontendCallbackUrl = `${process.env.FRONTEND_URL}/auth/linkedin-callback?token=${encodeURIComponent(customToken)}`;
    const res = NextResponse.redirect(frontendCallbackUrl);

    // Clear the state cookie after successful validation
    res.cookies.set(stateCookieName, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return res;
  } catch (error) {
    console.error('Error in LinkedIn callback:', error);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return NextResponse.redirect(`${frontendUrl}/login?error=callback_error`);
  }
}

