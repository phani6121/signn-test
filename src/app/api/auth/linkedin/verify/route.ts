import { NextResponse } from "next/server";

/**
 * Verification endpoint to check if LinkedIn OAuth environment variables are configured
 * This endpoint does NOT expose the actual values for security reasons
 */
export async function GET() {
  const requiredVars = {
    LINKEDIN_CLIENT_ID: !!process.env.LINKEDIN_CLIENT_ID,
    LINKEDIN_CLIENT_SECRET: !!process.env.LINKEDIN_CLIENT_SECRET,
    LINKEDIN_REDIRECT_URI: !!process.env.LINKEDIN_REDIRECT_URI,
    FRONTEND_URL: !!process.env.FRONTEND_URL,
  };

  const allSet = Object.values(requiredVars).every(Boolean);
  const missing = Object.entries(requiredVars)
    .filter(([_, isSet]) => !isSet)
    .map(([key]) => key);

  return NextResponse.json({
    configured: allSet,
    status: allSet ? "✅ All environment variables are set" : "❌ Some environment variables are missing",
    variables: {
      LINKEDIN_CLIENT_ID: requiredVars.LINKEDIN_CLIENT_ID ? "✅ Set" : "❌ Missing",
      LINKEDIN_CLIENT_SECRET: requiredVars.LINKEDIN_CLIENT_SECRET ? "✅ Set" : "❌ Missing",
      LINKEDIN_REDIRECT_URI: requiredVars.LINKEDIN_REDIRECT_URI ? "✅ Set" : "❌ Missing",
      FRONTEND_URL: requiredVars.FRONTEND_URL ? "✅ Set" : "❌ Missing",
    },
    missing: missing.length > 0 ? missing : [],
    redirectUri: process.env.LINKEDIN_REDIRECT_URI || "Not set",
    frontendUrl: process.env.FRONTEND_URL || "Not set (will default to http://localhost:3000)",
  });
}



