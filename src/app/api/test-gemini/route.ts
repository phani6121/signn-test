import { NextRequest, NextResponse } from 'next/server';
import { testModel } from '@/ai/flows/test-flow';
import { isApiKeyConfigured } from '@/ai/genkit';

export async function GET(request: NextRequest) {
  try {
    // Check if API key is configured
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: 'GEMINI_API_KEY or GOOGLE_API_KEY not found in environment variables',
        hint: 'Make sure to set GEMINI_API_KEY in your .env.local file',
        apiKeyPresent: false,
      }, { status: 400 });
    }

    // Test the Gemini API connection
    const testSubject = 'artificial intelligence';
    const response = await testModel(testSubject);
    
    return NextResponse.json({
      success: true,
      message: '✅ Gemini API connection successful!',
      apiKeyPresent: true,
      apiKeyPrefix: apiKey.substring(0, 10) + '...',
      testSubject: testSubject,
      response: response,
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('Gemini API test error:', error);
    
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to connect to Gemini API',
      apiKeyPresent: !!apiKey,
      apiKeyPrefix: apiKey ? apiKey.substring(0, 10) + '...' : 'Not set',
      hint: error.message?.includes('API_KEY') || error.message?.includes('401') || error.message?.includes('403')
        ? 'Invalid API key. Check if your GEMINI_API_KEY is correct at https://aistudio.google.com/app/apikey'
        : error.message?.includes('429')
        ? 'Rate limit exceeded. Please wait a moment and try again.'
        : 'Check your network connection and API key configuration',
      fullError: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    }, { status: 500 });
  }
}

