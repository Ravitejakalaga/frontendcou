'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useOnboarding } from '/context/OnboardingContext';

export default function GitHubCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const onboarding = useOnboarding();
  const { setToken, setIsAuthenticated, fetchUserData } = onboarding;
  
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const processedCodeRef = useRef(null);
  const isMounted = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    const processGithubCallback = async () => {
      const code = searchParams.get('code');
      const state = searchParams.get('state');
      
      console.log('Processing GitHub callback with code:', code);

      // Early return conditions
      if (!code || !state) {
        console.log('No code or state found');
        setError('Invalid callback parameters');
        setIsLoading(false);
        return;
      }

      // Check if we've already processed this code
      if (processedCodeRef.current === code) {
        console.log('Code already processed:', code);
        setIsLoading(false);
        return;
      }

      try {
        // Mark code as being processed
        processedCodeRef.current = code;
        
        console.log('Making request to backend');
        const response = await fetch('http://localhost:8000/api/v1/auth/github/callback', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            code,
            redirect_uri: 'http://localhost:3000/api/auth/callback/github',
            state
          })
        });

        if (!isMounted.current) return;

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Authentication failed');
        }

        const data = await response.json();
        console.log('Received response from backend');

        if (!isMounted.current) return;

        // Set authentication state
        setToken(data.access_token);
        setIsAuthenticated(true);
        
        // Fetch user data
        console.log('Fetching user data');
        await fetchUserData();

        if (!isMounted.current) return;

        // Handle redirect
        let redirectPath = '/dashboard';
        if (state) {
          try {
            const stateData = JSON.parse(decodeURIComponent(state));
            if (stateData.redirectPath) {
              redirectPath = stateData.redirectPath;
            }
          } catch (e) {
            console.warn('Error parsing state:', e);
          }
        }

        console.log('Redirecting to:', redirectPath);
        window.location.href = redirectPath;

      } catch (error) {
        console.error('Authentication error:', error);
        if (isMounted.current) {
          setError(error.message);
          setToken(null);
          setIsAuthenticated(false);
          window.location.href = '/?error=' + encodeURIComponent(error.message);
        }
      } finally {
        if (isMounted.current) {
          setIsLoading(false);
        }
      }
    };

    processGithubCallback();
  }, [searchParams, setToken, setIsAuthenticated, fetchUserData]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold mb-4 text-red-600">Authentication Error</h1>
          <p className="text-gray-600">{error}</p>
          <button 
            onClick={() => {
              processedCodeRef.current = null;
              window.location.href = '/';
            }}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold mb-4">Authenticating...</h1>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Please wait while we complete your authentication...</p>
        </div>
      </div>
    );
  }

  return null;
} 