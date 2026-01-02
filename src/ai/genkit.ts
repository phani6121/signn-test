
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

// Get API key from environment variables
// The googleAI() plugin automatically reads from GEMINI_API_KEY or GOOGLE_API_KEY env vars
const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

// Log warning if API key is not found (only in development)
if (!apiKey && process.env.NODE_ENV !== 'production') {
  console.warn('⚠️ GEMINI_API_KEY or GOOGLE_API_KEY not found in environment variables');
  console.warn('💡 Make sure to set GEMINI_API_KEY in your .env.local file');
  console.warn('💡 Get your API key from: https://aistudio.google.com/app/apikey');
  console.warn('💡 The app will work but AI features will fail until API key is added');
}

// Initialize Google AI plugin and Genkit
// The googleAI() plugin automatically reads GEMINI_API_KEY or GOOGLE_API_KEY from environment
let aiInstance: ReturnType<typeof genkit>;
let geminiFlashModel: any;

try {
  // Initialize genkit with googleAI plugin
  aiInstance = genkit({
    plugins: [googleAI()],
  });
  
  // Get model using the correct API
  // googleAI.model() is a static method, not on the plugin instance
  // See: https://genkit.dev/docs/integrations/google-genai/
  geminiFlashModel = googleAI.model('gemini-3-flash-preview');
} catch (error: any) {
  // Log error but don't throw - allows app to load
  console.error('❌ Failed to initialize Google AI plugin:', error.message);
  if (!apiKey) {
    console.error('💡 This is likely because GEMINI_API_KEY is missing in .env.local');
    console.error('💡 Get your API key from: https://aistudio.google.com/app/apikey');
  }
  // Re-throw only in production to fail fast
  if (process.env.NODE_ENV === 'production') {
    throw error;
  }
  // In development, create a mock that will throw helpful error when used
  throw new Error(
    `Google AI plugin initialization failed: ${error.message}. ` +
    'Please check your GEMINI_API_KEY in .env.local. ' +
    'Get your API key from: https://aistudio.google.com/app/apikey'
  );
}

export const geminiFlash = geminiFlashModel;
export const ai = aiInstance;

// Export API key status for debugging
export const isApiKeyConfigured = !!apiKey;
