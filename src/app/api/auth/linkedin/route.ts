import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function GET(req: NextRequest) {
  const clientId = process.env.LINKEDIN_CLIENT_ID!;
  const redirectUri = process.env.LINKEDIN_REDIRECT_URI!;
  const stateCookieName = process.env.STATE_COOKIE_NAME || "linkedin_oauth_state";
  const redirectCookieName = "linkedin_redirect_after_login";

  // Get redirect parameter if provided
  const url = new URL(req.url);
  const redirectParam = url.searchParams.get('redirect');

  // Generate secure random state
  const state = crypto.randomBytes(16).toString("hex");
  // Use only basic scopes that are available by default
  // w_member_social requires special permissions and may not be available
  const scope = encodeURIComponent("openid profile email");
  const oauthUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${encodeURIComponent(
    clientId
  )}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}&state=${state}`;

  const isProduction = process.env.NODE_ENV === "production";
  
  // Create redirect response and set cookie on it
  const res = NextResponse.redirect(oauthUrl);
  
  // Store state in cookie using NextResponse (works with redirects)
  res.cookies.set(stateCookieName, state, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: 600, // 10 minutes
  });

  // Store redirect parameter if provided
  if (redirectParam) {
    res.cookies.set(redirectCookieName, redirectParam, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: 600, // 10 minutes
    });
  }

  // Debug logging
  if (process.env.NODE_ENV === 'development') {
    console.log('LinkedIn OAuth initiated - State generated:', state.substring(0, 8) + '...');
    console.log('State stored in cookie:', stateCookieName);
    if (redirectParam) {
      console.log('Redirect parameter stored:', redirectParam);
    }
  }

  return res;
}


