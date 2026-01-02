import { NextRequest, NextResponse } from 'next/server';

/**
 * Get the Firebase custom token from the session cookie
 * This is used by the client to authenticate with Firebase
 */
export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('firebase_token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'No token found' },
        { status: 401 }
      );
    }

    return NextResponse.json({ token });
  } catch (error) {
    console.error('Error getting token:', error);
    return NextResponse.json(
      { error: 'Failed to get token' },
      { status: 500 }
    );
  }
}
