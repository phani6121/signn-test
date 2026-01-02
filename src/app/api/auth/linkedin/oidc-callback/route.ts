import { NextRequest, NextResponse } from 'next/server';
import { getFirebaseAdmin } from '@/lib/firebase-admin';
import { saveUserToFirestore } from '@/lib/firestore';

/**
 * LinkedIn OIDC Callback Handler
 * 
 * This endpoint:
 * 1. Receives the authorization code from LinkedIn OIDC
 * 2. Exchanges it for an ID token (OpenID Connect token)
 * 3. Creates a Firebase custom token using the LinkedIn ID
 * 4. Returns the token for client-side Firebase authentication
 * 
 * Flow: LinkedIn OIDC -> Code Exchange -> ID Token -> Firebase Custom Token
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');
  const errorDescription = url.searchParams.get('error_description');

  const stateCookieName = process.env.STATE_COOKIE_NAME || 'linkedin_oauth_state';

  // Handle LinkedIn errors
  if (error) {
    console.error('LinkedIn OIDC error:', { error, errorDescription });
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return NextResponse.redirect(`${frontendUrl}/login?error=linkedin_${error}`);
  }

  // Validate state
  const cookieState = req.cookies.get(stateCookieName)?.value;
  if (!state || !cookieState || state !== cookieState) {
    console.error('State validation failed');
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return NextResponse.redirect(`${frontendUrl}/login?error=invalid_state`);
  }

  if (!code) {
    console.error('No authorization code received');
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return NextResponse.redirect(`${frontendUrl}/login?error=no_code`);
  }

  try {
    // Step 1: Exchange authorization code for ID token (OIDC)
    console.log('🔄 Exchanging authorization code for ID token...');
    
    const tokenResponse = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: process.env.LINKEDIN_REDIRECT_URI!,
        client_id: process.env.LINKEDIN_CLIENT_ID!,
        client_secret: process.env.LINKEDIN_CLIENT_SECRET!,
      }),
    });

    if (!tokenResponse.ok) {
      throw new Error(`Token exchange failed: ${tokenResponse.statusText}`);
    }

    const tokenData = await tokenResponse.json();
    const idToken = tokenData.id_token;
    const accessToken = tokenData.access_token;

    if (!idToken) {
      throw new Error('No ID token received from LinkedIn');
    }

    console.log('✅ ID token received');

    // Step 2: Decode the ID token to get user info
    // LinkedIn ID token is a JWT, decode it to get user claims
    const idTokenParts = idToken.split('.');
    const decodedPayload = JSON.parse(
      Buffer.from(idTokenParts[1], 'base64').toString('utf-8')
    );

    const linkedinId = decodedPayload.sub; // 'sub' claim contains the LinkedIn ID
    const email = decodedPayload.email;
    const name = decodedPayload.name;

    if (!linkedinId) {
      throw new Error('No LinkedIn ID in ID token');
    }

    console.log('✅ User info extracted from ID token:', { linkedinId, email });

    // Step 3: Get or create Firebase user
    const { admin, db } = getFirebaseAdmin();
    const uid = `linkedin:${linkedinId}`;

    // Get user profile info if available
    let profileData: any = { email, name };
    if (accessToken) {
      try {
        const profileRes = await fetch('https://api.linkedin.com/v2/userinfo', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (profileRes.ok) {
          const profile = await profileRes.json();
          profileData = {
            email: profile.email || email,
            name: profile.name || name,
            picture: profile.picture,
          };
        }
      } catch (err) {
        console.warn('Failed to fetch LinkedIn profile, using ID token data');
      }
    }

    // Create or update user in Firebase Auth
    let isNewUser = false;
    try {
      await admin.getUser(uid);
    } catch (err) {
      await admin.createUser({
        uid,
        email: profileData.email || undefined,
        displayName: profileData.name || 'LinkedIn User',
        photoURL: profileData.picture || undefined,
      });
      isNewUser = true;
      console.log('✅ New user created in Firebase:', uid);
    }

    // Store/update user data in Firestore users table
    await saveUserToFirestore({
      linkedinId,
      email: profileData.email || '',
      displayName: profileData.name || 'LinkedIn User',
      photoURL: profileData.picture || '',
      linkedinAccessToken: accessToken,
      linkedinIdToken: idToken,
      linkedinTokenExpiry: Date.now() + (tokenData.expires_in * 1000),
      isNewUser,
    });

    console.log('✅ User data stored in Firestore');

    // Step 4: Create Firebase custom token for client authentication
    const customToken = await admin.createCustomToken(uid, {
      provider: 'linkedin_oidc',
      linkedinId,
      email: profileData.email,
    });

    console.log('✅ Custom token created for Firebase authentication');

    // Step 5: Set session cookie and redirect to analyze page or specified redirect URL
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:9003';
    
    // Check if there's a redirect parameter stored in cookies
    const redirectCookieName = "linkedin_redirect_after_login";
    const redirectParam = req.cookies.get(redirectCookieName)?.value;
    const redirectUrl = redirectParam || '/analyze';
    
    const res = NextResponse.redirect(`${frontendUrl}${redirectUrl}`);

    // Store the custom token in a non-httpOnly cookie so client can read it
    // This is needed for Firebase client-side authentication
    res.cookies.set('firebase_token', customToken, {
      httpOnly: false,  // Allow client-side access
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 3600, // 1 hour
    });

    // Store user info in a non-httpOnly cookie for client-side use
    // Note: These will be added to htmlRes below

    // Create a response with a script that saves tokens to localStorage
    // This ensures the tokens persist across browser sessions
    const htmlResponse = `
      <!DOCTYPE html>
      <html>
        <head>
          <script>
            // Save auth tokens to localStorage for persistent login
            localStorage.setItem('firestore_auth_token', '${customToken.replace(/'/g, "\\'")}');
            localStorage.setItem('firestore_user_uid', '${uid.replace(/'/g, "\\'")}');
            localStorage.setItem('firestore_linkedin_id', '${linkedinId.replace(/'/g, "\\'")}');
            console.log('✅ Auth tokens saved to localStorage');
            
            // Redirect to the target page
            window.location.href = '${frontendUrl}${redirectUrl}';
          </script>
        </head>
        <body>
          <p>Logging you in...</p>
        </body>
      </html>
    `;

    // Create HTML response with CORS and caching headers
    const htmlRes = new NextResponse(htmlResponse, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
      },
    });

    // Still set the cookies on htmlRes
    htmlRes.cookies.set('firebase_token', customToken, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 3600,
    });

    htmlRes.cookies.set('user_uid', uid, {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 3600,
    });

    htmlRes.cookies.set('linkedin_id', linkedinId, {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 3600,
    });

    // Clear state cookie
    htmlRes.cookies.set(stateCookieName, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });

    // Clear redirect cookie
    htmlRes.cookies.set(redirectCookieName, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });

    return htmlRes;
  } catch (error: any) {
    console.error('❌ LinkedIn OIDC callback error:', error.message);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:9003';
    return NextResponse.redirect(`${frontendUrl}/login?error=oidc_callback_error&details=${encodeURIComponent(error.message)}`);
  }
}
