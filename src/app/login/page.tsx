'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, RefreshCw } from 'lucide-react';
import Header from '@/components/app/header';

const errorMessages: Record<string, { title: string; message: string }> = {
  invalid_state: {
    title: 'Invalid Authentication State',
    message: 'The authentication state is invalid. Please try again.',
  },
  invalid_scope: {
    title: 'Invalid Scope',
    message: 'The requested permissions are not available. Please check your LinkedIn app settings.',
  },
  linkedin_error: {
    title: 'LinkedIn Authentication Error',
    message: 'LinkedIn returned an error. Please try again or check your LinkedIn app configuration.',
  },
  token_exchange_failed: {
    title: 'Token Exchange Failed',
    message: 'Failed to exchange authorization code for access token. Please try again.',
  },
  no_access_token: {
    title: 'No Access Token',
    message: 'Could not retrieve access token from LinkedIn. Please try again.',
  },
  profile_fetch_failed: {
    title: 'Profile Fetch Failed',
    message: 'Failed to fetch your LinkedIn profile. Please try again.',
  },
  no_profile: {
    title: 'No Profile Data',
    message: 'Could not retrieve profile information from LinkedIn. Please try again.',
  },
  callback_error: {
    title: 'Authentication Error',
    message: 'An error occurred during authentication. Please try again.',
  },
  invalid_token: {
    title: 'Invalid Token',
    message: 'The authentication token is invalid. Please try again.',
  },
  token_mismatch: {
    title: 'Token Mismatch',
    message: 'The authentication token does not match. Please try again.',
  },
  signin: {
    title: 'Sign In Failed',
    message: 'Failed to sign in with Firebase. Please try again.',
  },
  auth_init_failed: {
    title: 'Authentication Initialization Failed',
    message: 'Failed to initialize authentication. Please refresh the page and try again.',
  },
  no_token: {
    title: 'No Token Provided',
    message: 'No authentication token was provided. Please try again.',
  },
  no_code: {
    title: 'No Authorization Code',
    message: 'LinkedIn did not return an authorization code. This may happen if the authentication was cancelled or if there was an error. Please try again.',
  },
};

function LoginPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const error = searchParams.get('error');
  const redirect = searchParams.get('redirect');
  const errorInfo = error ? errorMessages[error] : null;

  const handleRetry = () => {
    // Redirect to LinkedIn auth, passing redirect parameter if it exists
    const redirectParam = redirect ? `?redirect=${encodeURIComponent(redirect)}` : '';
    window.location.href = `/api/auth/linkedin${redirectParam}`;
  };

  const handleGoHome = () => {
    router.push('/');
  };

  return (
    <>
      <Header />
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {errorInfo ? (
                <>
                  <AlertCircle className="h-5 w-5 text-destructive" />
                  {errorInfo.title}
                </>
              ) : (
                'Authentication Required'
              )}
            </CardTitle>
            <CardDescription>
              {errorInfo
                ? errorInfo.message
                : 'Please sign in with LinkedIn to continue.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {errorInfo && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error: {error}</AlertTitle>
                <AlertDescription>{errorInfo.message}</AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col gap-2">
              <Button onClick={handleRetry} className="w-full" size="lg">
                <RefreshCw className="mr-2 h-4 w-4" />
                Sign In with LinkedIn
              </Button>
              <Button
                onClick={handleGoHome}
                variant="outline"
                className="w-full"
              >
                Go to Home
              </Button>
            </div>

            {error && (
              <div className="text-sm text-muted-foreground mt-4">
                <p>
                  If this problem persists, please check:
                </p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Your internet connection</li>
                  <li>LinkedIn app settings in Developer Portal</li>
                  <li>Firebase Authentication configuration</li>
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div>Loading...</div>
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  );
}


